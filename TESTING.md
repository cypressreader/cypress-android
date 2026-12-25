# Real-device testing checklist

Things that could not be reproduced in a desktop browser and need a check on a real phone. Tick them off after trying them on the Android app (and, where noted, the web app in a phone browser).

## Open items

- [ ] **Nav badge stuck after "I have 5 minutes".**
  1. Open The Daily and tap "I have 5 minutes", then read or skip through the short list.
  2. Go back to the main lists.
  3. Check that the badge on the nav (the unread count) shows the real unread count, not the number from before.
  - Expected: the badge matches the number of unread stories.
  - Where: Android app and the web app on a phone.

- [ ] **"Why am I seeing this?" popover clipped near the screen edge.**
  1. On a story card near the right edge (and near the bottom), tap the small "i".
  2. Check the whole explanation is visible, with nothing cut off by the screen edge or the bottom bar.
  3. Try it on a card in the first column and the last column, in portrait and landscape.
  - Expected: the popover stays fully inside the screen.
  - Where: Android app and the web app on a phone.

## Must verify on a device before the next release

- [ ] **"Read it now" from a cold start.** Fully close CyPress (swipe it away from recent apps), then in another app (Chrome, for example) use Share, then CyPress.
  1. The "Shared with CyPress" box should appear on top, with Read it now, Add as a feed, Save the link for later and Cancel.
  2. Tap Read it now. The story should open in the reader.
  3. Repeat right after installing an update (so the What's New box is also waiting) and on a brand-new install (so set-up is waiting). The share box should appear once those are closed, never hidden underneath.
  - What is already checked: the app-side path was simulated in a desktop browser with a pretend pending share, and a bug where What's New or set-up covered the share box was found and fixed. What is not checked: Android handing the shared text to the app when it starts from cold. That needs a real phone.

- [ ] **The Daily downloads its edition ahead of time (Wi-Fi only).** Open The Daily on Wi-Fi with "Get stories ready in advance" set to anything but Off.
  1. Within a few seconds stories start getting a small check mark, one at a time with a pause between, and Quick Briefs and Deep Dives fill in as real reading times arrive (the page only redraws when you are at the top and not touching the screen).
  2. **Off switch:** set "Get stories ready in advance" to Off, then open The Daily. Nothing should download.
  3. **Wi-Fi only:** switch to mobile data (turn Wi-Fi off) before opening The Daily. Nothing should download, even if "Only on Wi-Fi" is off in Settings. Then start on Wi-Fi and turn Wi-Fi off a few stories in: it should stop after the story in progress.
  4. **Other stops:** it must not run in Offline mode, with Data saver on, or when the phone is in battery saver or the app's low-battery mode. It must stop when you leave The Daily (open All, Saved and so on) and when the edition changes (at 5:00 AM or 5:00 PM).
  5. **Failures:** a story that can't be downloaded stays under "Also in this edition", the page never breaks or waits on it, and it is not tried again until the next edition.
  6. Keep an eye on mobile data and battery use over a day on a real phone.
  - What is already checked: all of the above was exercised in a desktop browser with the download faked and the connection type, settings and page changed on the fly. Android's real connection type, battery saver and background limits are not checked.

## Added with recent changes (worth a look too)

- [ ] Tapping "Read on the original site" on a Subscriber Preview card opens a Chrome Custom Tab (Android app only).
- [ ] Sharing a link into CyPress shows "Read it now", and it opens the story in the reader.
- [ ] The Daily shows the right edition for the time of day (Morning from 5:00 AM, Evening from 5:00 PM) and ends with "You're all caught up".
- [ ] **Stories get ready sooner (Wi-Fi only).** On Wi-Fi, switch to a different feed and wait a few seconds: the first stories (nearest the top) should get their small ready check mark soon after, without opening anything. Scroll a screen or two and stop: the next ones below should start getting ready.
- [ ] **Stubborn sites.** On Wi-Fi, a site that usually shows only a short excerpt (for example a news site that cuts stories off) should, for its first few stories, open as the full text when you tap them, because the saved-copy, Morss and partner-copy routes ran quietly in the background.
- [ ] **Stops correctly.** With mobile data, Data saver, battery saver or low battery (20% or less, not charging), or "Get stories ready in advance" set to Off, none of the above should download anything. "Only on Wi-Fi" is now on by default.

## Experiment branch (experiment/daily-redesign): must verify on a real phone

- [ ] **Vibration (Settings, Battery and motion, "Gentle vibration").** A soft tap when you save a story, a tick the moment a pull to refresh is ready to let go, a deeper pulse when the Fin. page appears, and a longer double pulse on a milestone. Turn the switch off: nothing should vibrate. Needs the new VIBRATE permission in the build. - Not checked: only the web side exists in this environment; a desktop browser has no vibrator.
- [ ] **Pull to refresh tree.** Pull down on a list: the tree should draw itself line by line as you pull, fill softly at "Release to refresh", and keep swaying while stories load. Check it on a slow drag and a fast flick, and with Reduce motion on. - Not checked: real touch dragging.
- [ ] **Edition notice on the lock screen (Android app).** Turn on the digest and its notice, wait for the morning or evening slot. The notice should read "The Morning Edition is ready" with the cover headline, source and story count when expanded, and the headline should show on the lock screen. Turn off "Show the cover headline on the lock screen": the lock screen should then only say "Open CyPress to read it". - Not checked: no Android build or device here; the Java was reviewed but not compiled.
- [ ] **Launcher icon.** The default tree icon should now sit on a deep green background with a soft glow and a thin green ring, whole inside circle, squircle and square launcher shapes. The themed (monochrome) icon on Android 13+ should still look right. - Not checked: only a drawn preview in a desktop browser; no Android build here.
- [ ] **Tablet two-pane Today.** On a tablet (or a window 900px wide or more) the cover stays on the left while the stories scroll on the right. Rotate the tablet and resize a split-screen window: it should switch between the two layouts. Phones must look as before.
- [ ] **Milestones.** After reading to the end of stories on a 7-day streak (or the 10th, 50th, 100th finished story) a small card should appear once and go away by itself. - Not checked: real streak history.
- [ ] **Welcome edition.** On a brand-new install, finish set-up: Today should show a short "How this works" card under the cover until you tap Got it or reach Fin.
- [ ] **Export this edition (PDF) on Android.** On Today tap "Export this edition as a PDF": the share sheet should offer the PDF; open it in a PDF viewer and check the text is selectable, pages are two columns with a cover and contents. Check an edition with and without cover photo. Non-Western scripts print as "?" (standard PDF fonts only). - Not checked: the Android share sheet and a real PDF viewer (the file itself was checked with desktop PDF tools).
- [ ] **Back issues (off by default).** Settings, "Keep back issues": turn on, read Today for half a minute, then open Back issues in the menu: today's edition should appear as a cover. Change "Keep back issues for" and confirm old issues disappear. Open an issue offline and read a story. Turn the switch off: the menu entry goes away.
- [ ] **PDF pictures (Android app and the installed web app).** Export an edition and check each story page opens with its lead picture, the contents list has full headlines and page numbers, and nothing collides with the page edges. In the web app a few sites block their pictures from being copied; those stories simply have no picture. - Not checked: real phone PDF viewers (checked with desktop PDF tools only).
- [ ] **Continuous reading.** In scroll mode, read to the end of a story and keep dragging up: a hint should say "Keep pulling for the next story", then "Release for the next story", and on release the next story slides in. In page mode, turn the last page once (a hint appears) and again: the next story opens. Check it never fires by accident while scrolling normally, and that "Continuous reading" in Settings turns it off. The next story's text should already be stored (it is fetched quietly on Wi-Fi). - Not checked: real touch dragging and Wi-Fi/data rules (desktop wheel and button simulation only).

## Correction round, clusters 15–19 (experiment/daily-redesign) — must verify on a real phone
- [ ] Daily cover rotates photo / type / minimal across days, never the same look two days running; text legible in all three.
- [ ] Story hub: "Also covered by" teaser and "Full coverage" menu item open it; focus trap, Back/Escape return to the story; tapping a card always opens the article.
- [ ] Send to Kindle: share sheet opens pre-addressed to the saved Kindle address with the PDF attached (Android app); on the web build it downloads the PDF and opens a blank email. Amazon must have the sender on its approved list.
- [ ] Sidebar reading-time labels do not squeeze source names on a narrow sidebar.
- [ ] Calm reading preset: cream paper, Atkinson Hyperlegible, wide spacing; on an e-ink / low-refresh display.
- [ ] Jump to section in paged mode lands on the right page (long articles with real headings).
- [ ] Gift this story: share sheet shows the card image (quote vs headline versions) and it looks right.
- [ ] Text only mode: no picture requests on mobile data (check network), reader and lists stay usable.
- [ ] Pick up where you left off: only stories with >25% read or 60+ seconds appear, max 3, next edition only, thumbs-down hides.

## Build 75d57b1 and after (experiment/daily-redesign) — must verify on a real phone
- [ ] **Sidebar time labels (item 1).** Narrow the sidebar / use a small phone in landscape: source name stays whole on line 1, "N · M min" sits quieter on line 2; never a stubbed name. Check real widths and large system font.
- [ ] **Reader ··· menu (item 2).** Four labelled groups (Settings / Share / View / Story); the whole menu fits a phone without scrolling in portrait and landscape; every item reachable by TalkBack.
- [ ] **Smart card cropping (item 3).** On the phone WebView check whether face detection exists (cards with people should keep faces in frame); where it does not, portraits should be top-biased. Look at cards from BBC, Verge and a portrait-heavy source.
- [ ] **End-of-article card (item 4).** In page mode on a real phone, the end card never overlaps text and there is no blank page after it; also in scroll mode and with Large reader text.
- [ ] **Article image fallback (item 5).** BBC stories: no grey boxes. The exact cause of the original grey boxes was not confirmed here; if one still appears, note the story and the network.
- [ ] **Headlines WIRE label (item 6).** The "WIRE" label no longer overlaps the ticker at phone widths and with Large list text.
- [ ] **Cover photo vs typographic (item 7).** A story whose photo fails to load shows the designed typographic cover (never an empty void); a deliberate typographic cover still looks intentional.
- [ ] **Feed text size (item 8).** Settings → Look → Feed text size (next to Story card size): Compact / Comfortable / Large on a phone and a tablet, across Today, All stories, Headlines, Columns. Display type (masthead, section titles, cover headline) must not change; Large is one column; nothing clips. (Automated test only checks All stories.)
- [ ] **Checkmarks (item 9).** The small ready check (offline-ready) and the read state are distinct; no story shows read that you did not open. Check after a refresh and after an offline session.
- [ ] **Today cover (item 10).** No empty void on the cover on a real phone; admin actions (Export PDF, Share cover, Send to Kindle, Catch me up) reachable.
- [ ] **Polish nits (item 11).** Quote of the day names the person quoted; The Well does not repeat a cover story; Sunday week panel fits on a phone.
- [ ] **Page-mode column voids (item 12).** Open five or six long articles on a tablet (portrait and landscape): columns are filled; partial gaps beside a tall table or code block are known and acceptable.
- [ ] **One-letter tiles (item 13).** Folder and source tiles with a single letter look optically centred on the phone's font rendering.
- [ ] **Article picture shows once.** Open stories from several sources on a slow connection: the lead picture never appears twice, even briefly (it now sits in the body); a story whose text lacks the picture still shows it at the top.
- [ ] **Brief lead picture.** Daily → Brief: the lead picture fills its frame on phone and tablet and keeps faces in frame. The reported "small strip" was not reproduced here with synthetic pictures; confirm on real stories.
- [ ] **Quote of the day speaker.** Daily → Brief: the quote is attributed to the person quoted (outlet shown after it); only when no story has a named speaker does it show the outlet alone.
- [ ] **PDF magazine redesign.** Export an edition from your real feeds on the phone (Today → Export PDF, and Send to Kindle) and open it in the Kindle app / a PDF viewer: the cover photo fills the page; contents entries and "Up next" cards jump to the right pages and the bookmark list opens; "Read at …" links open the story; features alternate full-bleed and half-bleed openers; the back page ends with the CyPress mark. Check real publisher photos crop well (faces, tall images), accented and non-Latin text (non-Western-European letters still print as "?"), and a long edition (20+ stories). Stories section shows thumbnail, headline, opening lines and source only (full text is kept for the longest pieces, 600+ words).
- [ ] **PDF from your real feeds (second pass).** Export from your phone and check: a drop cap's word is whole when you select or copy the text (e.g. "Trump said", not "rump said"); no words run together beside links or italics; long headlines in Contents are never cut and page numbers stay clear of them; each "Read at …" green button is easy to tap and opens the story. Checked here with real BBC, TechCrunch and The Verge pages through poppler; not checked in the Android PDF viewer or Kindle.

## Phase 2 batch (experiment/daily-redesign) — must verify on a real device
- [ ] **YouTube inline.** A story with a video shows a Play card; tapping plays inline (Android app and Safari). A video whose uploader disabled embedding falls back to "Opens in YouTube". Check the privacy page lists the YouTube requests.
- [ ] **End mark.** The colophon at the end of a story is the CyPress logo in the theme's colour, in a few themes (light, dark, cyber, sepia).
- [ ] **Hero margin.** The lead picture has air below it in every reader layout (Automatic, Photo on top, Hero spread, Classic) on phone and tablet.
- [ ] **Clean extraction.** Open BBC, TechCrunch, The Verge, Ars Technica and Guardian stories: no photo-credit lines, "View image in fullscreen", cookie lists or author/date rows in the text; a short or cluttered result offers "View the site here".
- [ ] **Android hamburger.** On a real Android phone (and in the Android app) the menu button never overlaps "The Daily" or any title, in all themes. (Not reproduced in desktop Chromium; the icon box is now fixed.)
- [ ] **Feed text size** sits beside Story card size (Settings → Look and Layout).
- [ ] **Drawer, promos, ghosting.** The reader's edge tab says "Feeds"; its drawer has a header and a close button; event ads and sponsored posts (e.g. TechCrunch Disrupt countdowns) never appear as stories; scroll the feed and open the drawer over a paged article on Android: no duplicate offset text. The empty rounded box under the byline is now the "At a glance" note.
- [ ] **Toolbar labels.** Back / Save / Listen / More sit inside their buttons on a tablet, in a few themes.
- [ ] **Performance and loading (Safari macOS and iOS, Android).** Scrolling a long feed and turning pages feel smooth (this pass was measured in Chromium only; Safari could not be measured here). Pull to refresh: the logo fills as fast as the feeds load. A slow BBC story shows seconds and the route being tried, and after 16 s offers View the site here.
- [ ] **Story position.** "Story N of M" appears in the pinned section bar under the header while scrolling, is not tappable, and nothing floats over the cards.
- [ ] **Magazine layout.** On a wide screen (tablet landscape / desktop), no big empty void under the headline and no half-hidden box at the page edge.
- [ ] **PDF faces.** Export from your real feeds: no headless or chin-only crops on the cover, openers or cards; pictures that would be cut heavily appear whole on a blurred background; opener text is fully inside the page on your PDF viewer / Kindle.

## Phase 3 — instant open (preloading): must verify on a real phone
- On Wi-Fi + charging: open Daily, wait ~1 min, go to airplane mode, tap several Daily stories: each opens instantly with full text, no "Loading".
- On mobile data (Wi-Fi off): nothing is fetched ahead; data-saver on Wi-Fi also holds back bulk downloads.
- Read story 1 on Wi-Fi, then open 2–4 immediately: they appear instantly. Scroll All Stories: stories just below the screen open instantly.
- Low battery (<20%, not charging): only a few stories are fetched ahead.
- Check scroll stays smooth on a low-end phone while background fetching runs.

## Release blockers from device testing (preview 7c1bd69)
- [ ] **Hamburger vs "The Daily" (Android).** Could NOT be reproduced here (Chromium at 320–412px with Android UA, all 30 themes: menu button 14–52px, title starts at 62px, no overlap). Added defences: text auto-sizing off (`text-size-adjust:100%`), 4px extra title margin, menu button above the title in stacking order. Implemented, unverified: confirm on the phone; if it still overlaps, send the screenshot plus Android font-size and display-size settings.
- [ ] **"N min left" pill.** In scroll mode the card now stops above the pill; in page mode the pill sits below the text area (checked at 320/360/412px). Confirm on the phone, also with large system font.
- [ ] **Hamburger vs title, round 2 (Android, feed/folder headers).** Your screenshots show the title starting ~20px from the left edge, i.e. the browser laid the title out as if the menu button took no space (simulated here by forcing the button out of the flow: reproduces the exact picture). Added a measured safety net (`hdrClear`) that pushes the title clear of the button whenever they would touch; normal layouts are untouched. Root cause of the browser behaviour is unknown. Implemented, unverified on the phone. NB: the screenshots show no orange preview bar, so check the address is the preview site (…/cypress-preview/app/), not production.
- [ ] **Page-turn flick (found by the flaky `deep` gesture tests).** A drag that pauses before the finger lifts no longer counts as a flick (speed is ignored if the last movement was over 120ms before release). On a real phone: a quick flick still turns the page; a slow drag that rests, then lets go before halfway, springs back.

## Release 1 "Stop the bleeding" — must verify on a real phone
- [ ] **B14 Export PDF, Android.** Tap Export PDF on Daily: the share sheet ("Save or share") opens with a real PDF (open it from Drive/Files). The JS side is tested (the file handed to the native share is a valid PDF); the Android share sheet itself is not testable here. Web: if a browser ignores the automatic download, the "ready" note's Save PDF button must deliver it (tested in Chromium only; please also try Safari/Firefox).
- [ ] **B22 Wrong-feed stories.** With a feed that is offline (e.g. Zen Habits), its folder view shows no stories from other sites. Cause found by code reading and a mock test of the Google News / Bing fallbacks; not reproduced with the real feeds.
- [ ] **B23 Added feeds.** Add a feed from the list and by pasting an address: the note says "Added X to “Folder”", Open takes you to it, the folder picker is visible when the dialog opens.
- [ ] **B27 Brief links.** In Daily > Brief, tap each "Three to know" link: opens in the in-app reader, never the browser.
- [ ] **B28 Themes.** Typewriter (light): the edition progress line is readable on days the Minimal cover shows; the theme list shows exactly one selected theme.
- [ ] **B29 Slider.** With TalkBack, "Position in story" announces a percentage that follows your position.
- [ ] **B30 Stats.** Open ~4 stories and read them to the end: Stats says 4 opened, 4 read to the end.
- [ ] **B37 Grid holes (VISIBLE DESIGN CHANGE).** A two-column rows block ending on one card now shows that card full width. Check on your phone at the 515 dp setting; if the holes you saw are elsewhere, send a screenshot of the surrounding cards.
- [ ] **B41 First-run picker.** One selected state (check); tap again clears it completely.
- [ ] **Item 13 (magazine layout)** NOT changed: could not reproduce an orphaned opening paragraph. At about 900×700 the left column has ~200px of empty space under the title while "At a glance" sits at the top of the right column. Send the screenshot/viewport if this is what you meant.

## Hotfix: Export PDF in the Android app — must verify on the phone
- [ ] **Export PDF (Galaxy Z Fold).** Daily > Export PDF: the Android share sheet opens carrying the PDF (try "Save to Drive"/"Files", and send it to yourself). The "ready" note says "Pick where to save or send it" (never "downloads"); its Save PDF button reopens the share sheet.
- [ ] **If it still fails, the screen now says why.** A failure note shows the real reason, e.g. "Couldn't share the file: Share failed: IllegalArgumentException: … (while making the file shareable (authority com.cypress.reader.cyfiles))". The step in brackets names where it broke: reading the request, decoding the file, writing to the cache, making it shareable (the FileProvider), or opening the share sheet. A share that never answers is reported after 25 s with the file size. Tap Copy and send me the text.
- [ ] **Kindle send** goes through the same route: "Send to Kindle" opens the share sheet with the address filled in.
- Not testable here: the real Android share sheet, the FileProvider, and large-file limits of the bridge. The JS side is covered by tests/pdf_export_native.js (mocked bridge: resolves, rejects, absent, never answers, Kindle).

## Release 2 "Read anything well" — must verify on a real phone
- [ ] **B11/B12 Bot-checked sites (Android).** Open stories from The Hill, CBS News and HowStuffWorks: they should load, retrying quietly if the first answer is a bot check (HTTP 202/429). On the phone the app's own browser headers may differ from what Chromium sends: confirm The Hill stops answering 429. If a site still refuses, the note should say "Blocked ... bot check", not "slow".
- [ ] **B12 View the site here.** On a story that cannot load, tap View the site here: it shows "trying route N of M", then either the page or a clear message with Try again, within about 30 seconds (never an endless "Loading site…").
- [ ] **B2 Share links.** Share a story: a toast says "Making a short link…", then the link is https://cypressreader.com/s/<7 letters>. The worker answers fine from here (HTTP 200 with a code), and the app code was unchanged since 1.21, so the long links David saw may come from a slow phone connection (previous wait 3.5 s, now 6 s plus one retry). If you still get a long link the toast now says why.
- [ ] **B9 New Scientist.** Could NOT be reproduced here (the site refuses this server with HTTP 406). Fixed what could be shown: the counter no longer says "last page" on page 1 (any short or cut-off story). Added conservative New Scientist cleanup rules. Check a New Scientist story: the "Truncated source text" note and the two-column split (headline/photo on one side, text on the other) need a real look.
- [ ] **B10 Generic extractor.** Measured, no change: a second Readability-style finder matched the current one on 76 of 83 usable cached pages, did worse on 7, better on none. See the report.
- [ ] **Item 4 Junk text.** Read a CNBC story: no "Notice of Right to Opt-Out…", "Allow Sale of My Personal Info", "News Tips", "Ad Choices". Guardian live blog: no "25m ago" / "15.45 EDT" or "UP NEXT" inside the text. The CNBC sample could not be fetched here, so the rules were built from your PDF's text and tested on a synthetic page.
- [ ] **B51 Photo credit.** Engadget story with "Fadfebrian/Getty Images": the credit is not the first line.
- [ ] **B4 Full coverage.** Open a story with other sources: the compare picker starts on a different source, and no story appears twice.
- [ ] **B3 Picture retry.** On a story whose first picture fails, tap Tap to try again: one picture appears. Could only be reproduced in one variant here (lead photo failing inline).
- [ ] **B21 Drop cap.** A story that opens in capitals shows a drop cap with normal-case text.
- [ ] **Item 14 PDF crops.** NOT reproduced: the PDF already frames photos with the face-aware framing and letterboxes heavy crops (tests/pdf_crops.js passes, and your exhibit shows no headless crops). The browser FaceDetector is missing on most Android phones, so on the phone it falls back to the detail-based point; look at the exported PDF's photos.
- [ ] **Item 15 Opener text clipped.** NOT reproduced: in your exhibit PDF the opener text starts at 48 pt from the left edge, and no text clipped at the left edge in the app at 360/412/820/1100 px. Send a screenshot if it persists.
- [ ] **B22 follow-up.** Folder "Lifestyle" IN BRIEF holds no hard news from other sites. Saved Google-News/Bing stand-in stories from other sites are dropped at start (the next refresh brings the right ones).

## Instant open — must verify on a real phone
- [ ] **Airplane-mode tap.** On Wi-Fi, open the app (any screen), wait about two minutes, then switch to airplane mode and force-close and reopen CyPress. Open Daily and tap several stories: each should open at once with full text and no "Loading". Tested here with the network switched off in Chromium (206 ms, zero requests); the phone's real WebView storage is the part to confirm.
- [ ] **Wi-Fi only.** On mobile data (Wi-Fi off) nothing should be downloaded ahead. The app decides this from `navigator.connection.type`; some Android WebViews do not report it, in which case the app treats the network as unknown and takes at most 6 stories. Check which happens on your phone.
- [ ] **Whole edition.** After a few minutes on Wi-Fi with the screen on, all ~40 Daily stories show the "saved" mark. On a low battery (not charging, under about half) only a few are saved.
- [ ] **Read-ahead.** Read a story; the next one opens instantly. Close the story before it finishes loading: nothing keeps downloading for it.
- [ ] **Pictures stay lazy.** The save does not fetch pictures (the "offline photos" setting is separate and unchanged). The next story's lead picture may appear a moment after the text, since pictures are no longer warmed up ahead (this changed in 1.72).
- [ ] **No scroll hitches** on a low-end phone while the edition downloads.

## Covers + B60–B63 — must verify on a real phone
- [ ] **Type cover.** Settings > cover picker: "Type" is listed with a preview. Choose it: the Daily cover is the big typographic one every day, also on a story with no photo. (Automatic still rotates photo / type / minimal.)
- [ ] **Every cover style at Type's scale.** Flip through the picker styles on your phone (and a tablet/fold): each should fill about the whole screen edge to edge with a big headline. These were tuned by screenshot in Chromium only (412 and 1100 px wide); check that no headline or masthead is cut off, and that the first story cards below are still reachable by scrolling.
- [ ] **B60 joined words.** Re-open the story that showed "companysaid": it should read "company said". Stories may still show words glued if the publisher really sent them glued with no spacing at all (the app only fixes the cases where an element sat between two words).
- [ ] **B61 story-open jump.** Tap stories on the phone, with and without a slow connection: the story should appear steady with no sliding text or late pushing down when the picture arrives. Reproduced here only as a 159 px jump on a wide screen (fixed); the phone case was not seen here.
- [ ] **B62 Wire ticker (NOT reproduced here).** Chromium draws it cleanly. Likely cause on a phone: a very wide moving layer. It is now 4 short headlines (under 3000 px wide). Check Headlines on the phone: if glyphs still look scrambled, send a screenshot.
- [ ] **B63 My Feeds arrows (NOT reproduced here).** The arrows expand and collapse on a touch tap in every phone width I tried (320 to 820 px). I made the arrow's tappable area 44 x 44 px and removed double-tap delay. If it still does nothing on the phone, send the phone's font size / zoom settings and a screen recording.
## 1.79 — My Feeds + scroll stutter — must verify on a real phone
- [ ] **My Feeds opens.** In the side menu, tap My Feeds (the label or the arrow): the folders appear; tap again: they hide; it stays that way after closing and reopening the app. Reproduced from your recording (the open state was undone straight away) and fixed; tested with touch taps at 360 to 884 px wide.
- [ ] **Deep reads and Sunday scroll.** Scroll both on the phone: they should now feel like Smart and Top. Measured here only as style work (about 5 to 7 times less per scroll with the effect removed). Chromium on this server could not show the stutter itself, so the phone is the real check. If it still stutters, say which part of the page (images, the quote cards, the top).

## 1.80 Cover headlines and design rules — must verify on a real phone
- [ ] **Look at every cover style** (Settings > cover picker) on your phone, in a few themes, with a long headline on top: nothing cut off mid-word or ending in "...", no text on text, no text over a small picture, story boxes readable. Checked here by 21 styles x phone and tablet widths, with a headline-fit test (long headline, one very long word) and a rules test; and by eye on screenshots in the default look and two other themes. Your own device fonts/zoom (515 dp width, font 4/8) were not tested.
- [ ] **Poster and Italic Mix now have no photo** (type-only, by design: a photo you cannot see is gone). Say if you want a photo back in either.
- [ ] **Faces (rule 6).** Covers now show a wide photo WHOLE (full width, over a blurred copy of itself) whenever filling the space would cut away more than about a fifth of it; tested here with a photo of two people (one at the right edge) on a flag, in 21 styles at 360, 412 and 820 px: at least one full face is always visible, and both in nearly all. A phone's own face finder is no longer needed for this. Check with your Musk/Trump photo on Photo, Split, Block and Spotlight. Old note:  Covers keep the existing focal point (face-aware where the phone has a face detector; most Android phones do not, so it falls back to the most detailed area of the photo). No face detector runs on this server, so partial faces could not be tested. Send a cover where a face is cut in half and I will add a rule for it.
- [ ] The video you tried to send did not reach me (cut-off zip). Screenshots of the worst combinations (theme and cover style named) would let me check them directly.

## 1.81 — Wire ticker, Gallery, picture dedupe, cover names — must verify on a real phone
- [ ] WIRE ticker: on All Stories / Headlines, tap a headline in the moving strip; that story should open. (Works in the automated test with a real tap; not tried on a phone.)
- [ ] Open the Ars Technica "Claude AI submitted false murder tip" story: the phone-icon photo should appear once, not twice in a row. Unverified: only a made-up page was tested, the real page markup was not reproduced.
- [ ] Cover masthead: set the cover to Photo and text (formerly Side by side) and Gallery on a tablet or wide screen; "CyPress" must sit fully inside its column, never cut off at the right edge. (Could not reproduce the cut-off on 1.80; the masthead now shrinks to fit as a safety net.)
- [ ] Gallery cover on a wide screen: the headline stays inside its text column with space at the right.
- [ ] Cover picker: names read Photo and text and Journal; descriptions match the layouts.

## 1.82 Phase 1 fixes — must verify on a real phone
- [ ] Photo and text cover (tablet / unfolded): photo is clearly the bigger half, headline and "CyPress" are not oversized next to it. On a phone this style shows as Full photo (it needs a wide screen).
- [ ] Cards: source names ("BBC News"), "N sources" badges and "Also from…" lines show in full (they wrap onto a second line on very narrow cards). Stats → Top sources shows full names.
- [ ] Milestone badge (streak or finished-stories): number and label sit comfortably inside the circle. Try a 7-day streak and 1,000 stories if you can trigger them.
- [ ] Share cover: the gold "THE EVENING EDITION · NO." line and the CYPRESS name are clean (letters not squished or overlapping).
- [ ] Settings → Cover style (plain list) shows the same 25 styles and names as the picker.
- [ ] Re-check from the batch that were already fixed in earlier releases and pass in automated tests only: Related reads opens the right story, short share links, image retry shows one picture, Compare coverage, no ads as cover story, 202/429 sites (thehill.com, howstuffworks.com) load, Saved "Time I have" filter, Clear history asks and says so, trimmed More menu (11 actions), "Story N of M" gone, reading progress inside the bar, side-by-side reading toggle (off by default), Brief links stay in the app.

## 1.85 Feeds — must verify on a real phone
- [ ] Add a feed → type **ctv**, **nyt**, **wapo**, **gurdian**, **home decor**, **knitting**, **sleep**: sensible results; adding one puts it in the folder named under it and shows "Added to …".
- [ ] A word that matches nothing (for example **ctvv**) shows "Did you mean …" and the add-it-yourself instructions straight away (not only after the web check ends).
- [ ] Paste a site address (a blog, a news site, a Medium or Substack page, a WordPress or Blogger site): "Found a feed on that site" appears with "will be added to “<your folder>”"; change the folder menu and the line changes; adding puts it in that folder (no new "Other" folder).
- [ ] The Back button (inside Browse topics and the other lists) is clearly visible and easy to tap with a thumb.
- [ ] Settings → Import/Export or Add a feed → **Import a feed list (OPML)**: pick a real OPML file from your other reader (Feedly, Inoreader, NetNewsWire…). The preview counts look right, folders are kept, and Undo works. (The Android file picker cannot be driven here.)
- [ ] The Lifestyle folder (Life Kit, Lifehacker, The Art of Manliness, Zen Habits): after a refresh, no hard news (Pope, hurricanes, Justice Department…). If Life Kit is unreachable it stays empty/offline instead of showing NPR news.
- [ ] 734 feeds were "verified" from this server; some may behave differently from your phone (publisher bot checks). If a newly added feed shows no stories, tell me which one so it can be fixed or removed.
- Not in this phase: click-one-headline training changes, change monitoring, and serving feeds over Wi-Fi (items 7, 9 and 10 of B46; "Teach CyPress" and "Watch a page" already exist from an earlier release).

## 1.84 Export redesign — must verify on a real phone
- [ ] Open a story → ··· menu → **Save as PDF**: one tap. A note says it is working, then the Android share sheet opens with a PDF. The PDF opens in your PDF app; text is easy to read (not tiny); the headline has no "FOR SUBSCRIBERS"; pictures from the story are in it.
- [ ] Open a story → ··· menu → **Send to Kindle** (first time): the Kindle address question appears (the field wants the @kindle.com address; the approved-sender note is a separate line). Save it, then your email app opens with an EPUB attached and your Kindle address filled in. Send it and check it arrives on the Kindle (Amazon may take a few minutes; the sending email address must be on Amazon's approved list).
- [ ] Settings → Stories → **Kindle books**: try both Black and white and Color. On an e-ink Kindle the black and white book should have grey pictures and a high-contrast cover; on a colour Kindle/Kobo the colour book keeps colour. Check the type size is comfortable and the contents (Go to) works.
- [ ] Saved → **Pick stories**: tap 2 or 3 stories (a check appears, the story does not open), then **Make PDF**: a mini-edition with a cover, contents and the full stories. Also try Send to Kindle from the same bar, Share links, Pick all and Done.
- [ ] Today (the Daily): there is no Export PDF or Send to Kindle any more; Catch me up and Share cover are still there.
- [ ] Tap Save as PDF / Send to Kindle twice quickly: only one file is made and the buttons are greyed while it works.
- [ ] A story that only has its summary stored (never opened): the note says to open it once first.
- Honest limits: the share sheet, the email hand-off and how the EPUB looks on a real Kindle cannot be tested in this environment (the EPUB passes the official EPUBCheck validator with no errors or warnings). The old "tap Export PDF several times" problem could not be reproduced here; the new buttons answer immediately and ignore a second tap, but only a phone can confirm.

## 1.83 Cover picker previews — must verify on a real phone
- [ ] Settings → Cover style → open the picker on the phone: every tile should look like the real cover (not an old design). Check Poster and Italic mix (no photo), Chapters (title, four stories, one photo), Top plays (numbered list), Journal, Gallery, Type.
- [ ] The tiles scroll smoothly (each is a full cover drawn small, 25 of them); the picker opens without a noticeable pause on your Z Fold.
- [ ] Quick looks (the 8 small thumbnails in Settings) still look right.
- [ ] On the unfolded screen the previews use the wide layouts (Photo and text, Triptych).

## 1.86 Read aloud sync and pauses — implemented, unverified; must verify on a real phone (needs real voices)
- [ ] Android app, any story, tap Read aloud with the phone's own voice: the highlighted word should match the spoken word within about half a second, and stay that way for the whole story (before: seconds behind). Try Rate 1.0, 1.5 and 2.0.
- [ ] Try two or three different voices (Settings → Voice). Some engines report words late or early; note which and how far off.
- [ ] Listen for breaths: a clear pause after the headline, after subheadings, and between paragraphs; none in the middle of a paragraph. Pauses should shrink at faster rates.
- [ ] Skip paragraph/sentence, pause and resume, and changing the rate mid-story still land on the right word.
- [ ] Lock the screen or minimise the app while reading: speech continues, and the highlight is on the right word when you come back.
- [ ] Two-voice quotes (Settings → Quote voice) still switch voices; no double pause around quotes.
- [ ] In a desktop browser (Chrome/Edge/Safari): highlight follows, paragraph breaths are audible.

## 1.87 Home-screen widgets (B67) — implemented, unverified; must verify on a real phone
Android only; nothing here could be built or run in the dev environment (the app is compiled by the release build). If the release build fails, read the compile error first: the widget code is the newest Java.
- [ ] Remove any old CyPress widget from the home screen, then add each of the three from the widget list: "CyPress Top Story" (2x2), "CyPress Headlines" (4x2), "CyPress Ticker" (4x1). They should all show stories after opening CyPress once.
- [ ] Top Story: big faint number top right, gold source line, serif headline, "1 of 5" and two arrows at the bottom. Arrows flip stories; tapping the headline opens that story; it flips by itself after about 30 minutes.
- [ ] Headlines: make it taller and shorter. Short = 3 rows without pictures; medium = 3 rows with pictures; tall = 4 rows with pictures. No empty gap at the bottom at any size. Tapping a row opens that story; tapping the CyPress title opens the app.
- [ ] Ticker: one story, kicker says BREAKING (or LATEST if nothing is breaking), changes about every 15 minutes (Android may delay this in battery saver or Doze; note how late it runs).
- [ ] New edition: when the morning or evening edition arrives (or after pulling to refresh and leaving the app) all three switch to the new top story and go back to the first one. Watch for the quiet "Updating…" and that old headlines are not shown as new.
- [ ] Light and dark: switch the phone's dark mode; check all three are readable, no green wash, no clipped text. If a widget keeps the old colours, note it (a widget may need one update to repaint).
- [ ] Tap targets: arrows and rows feel at least thumb-sized; the screen reader reads "Previous story" and "Next story".
- [ ] Phone left alone overnight: widgets do not show yesterday's headlines as if current (after about 14 hours they say "Tap to refresh").
- [ ] Reboot the phone: the Top Story and Ticker keep flipping afterwards.
- [ ] Z Fold: unfolded and folded home screens both lay the widgets out sensibly.
- [ ] Read stories are dimmed on all three. (The old Save button on the widget card is gone from the new design.)

## 1.89 Instant opens — must verify on a real phone
- [ ] Wi-Fi: read a story to its end (scroll or turn to the last page), wait about 10 seconds, then tap Next up or a Related read: it should open with no loading note. Try with Airplane mode switched on after waiting: it should still open.
- [ ] Mobile data only: reach the end of a story; nothing should be downloaded in the background (check data use in Android settings if you can). Same with Data saver on.
- [ ] Tapping any story in a list: the reading panel appears at once; the text arrives a moment later with a quick fade, no jumping. Try a story with a big top picture on slow Wi-Fi: the text must not jump down when the picture arrives.
- [ ] Cold start (swipe the app away, open it): time to the first story. Note whether it feels faster than 1.87 on the Z Fold, and whether anything looks empty for a moment (the feed refresh now starts a moment after the first screen).
- [ ] Words: re-open the Next Web and Vox stories that showed "companysaid" / "Bloomberghas" and a few others; no joined words. (Words glued by the publisher itself with no element between them cannot be told apart and are left as they are.)
- [ ] The full-edition Wi-Fi pre-download from earlier releases is unchanged (it is already in main; see 1.72 notes). Still must be checked on a phone on and off charge, per its own items.

## 1.90 Deep-dive criticals — must verify on a real phone
- [ ] Read aloud (phone's own voice): pause, wait, resume, repeat a few times at rates 1.0 and 1.5. Nothing should be skipped: the first word after resuming is the one you were on.
- [ ] Sleep timer: start reading aloud, set a 1-minute timer, turn the screen off and put the phone down. Reading must stop at about a minute (and the lock-screen controls disappear). Repeat with the app in the background. Then set a timer, change it to Off, and confirm reading carries on.
- [ ] Widgets (Android only, none of this could be run here): the Headlines widget at a normal 4x2 size shows small pictures beside the stories; after a restart of the phone the Top Story and Ticker keep flipping and the pictures are still there; switch off Wi-Fi, add the widget, switch Wi-Fi back on: the pictures appear within a few minutes. Leave the phone for 14+ hours without opening CyPress (or turn off background refresh): the widgets say Tap to refresh, and tapping shows Updating… and then new stories (not just opening the app).
- [ ] PDF of a story with a big first letter: copy its text from your PDF viewer or have it read aloud; the lines come out in order.
- [ ] A story with a quoted letter or long quote written as a block (for example a Van Gogh letter on a WordPress site): Save as PDF and Send to Kindle keep every quoted paragraph. A short story with a quote still shows its pull quote in the PDF.
- [ ] Feeds: refresh with many feeds (30+) on mobile and Wi-Fi: no stall; a feed that is gone for good stops being retried on every refresh (pull to refresh still tries it). Import an OPML file with more than 300 feeds: the dialog says only the first 300 are taken.
- [ ] Cyber Dawn and Pixel themes: the headings use Rajdhani and Silkscreen (check once on Wi-Fi after choosing the theme).
- [ ] Privacy: please check in the Cloudflare dashboard (Analytics and Logs → Web Analytics) that automatic installation of the web analytics script is OFF for cypressreader.com. A check of the live pages found no such script (home, app and a share page), but the dashboard setting could not be seen here. If it is on, tell me and the privacy page will be changed back to name it.

## Preview: flagship audio and reader (branch preview/flagship-audio) — must verify on a real phone
- [ ] Feed rhythms: List (flat index, hairlines, tracked small-caps source, muted time), Cards (12px framed cards, no shadows), Headlines → Cards (big lead headline over small companions) and Columns (ruled serif columns). Check them on the phone and tablet in a light and a dark theme.
- [ ] Reader: the header (kicker, display title, byline with the author and a reading time counted from the text), the 700px measure when scrolling down, and the new drop cap on a feature story.
- [ ] Quiet sweep and callouts: open stories that carry a newsletter box or a "Related reading" list. The box should fade out about 0.3 s after the text appears; the list becomes a callout card. Tell me about any real text that disappears.
- [ ] Photo tint: with Settings → "Tint pages with photo colors" on, a story with a photo takes a faint color on the page (a 4% breath; it is skipped whenever it would cost legibility). Check a dark theme and Sepia.
- [ ] Lock screen: start Listen, lock the phone, and use play, pause and skip from the lock screen and from Bluetooth headphones. (Already built in 1.86; unchanged here.)
- [ ] Read-aloud highlight: already driven by the voice's own word reports with the clock only as a fallback (1.86); unchanged here. If it still runs ahead, Settings → Reading → Voice timing → Reset.

## 1.93 Settings and reader UX — must verify on a real phone
- [ ] Reader "Aa" button: open any story, tap Aa. A−/A+, Auto/Pages/Scroll, Tight/Normal/Roomy and the sepia switch should reflow the story live without closing it; Escape (keyboard) or a tap on the story closes the popover; TalkBack should read each button with its own name and say which pill is selected. Check it does not cover the reader bar buttons on a small phone and that it is easy to reach with one thumb.
- [ ] Settings → Reading and Listening: the sample passage at the top follows font, size, spacing and alignment. Fonts are real Google fonts only on a phone; I could only test with fallbacks here.
- [ ] Settings → About and Help: "Developer and diagnostics" holds the four developer rows; each still works. "Reset appearance and reading settings" asks first, then resets look and reading only; check feeds, folders, Saved, highlights and sync are untouched.
- Not changed: Settings already had a search box (Search settings on the Settings home page) and per-page "Reset this section", so I did not add a second search box.
- [ ] Editorial cards and covers (1.93): scroll the Daily and All stories on the phone and tablet. Check the small-caps kicker is readable on every card (cards on a brand color or photo use white; light rows use the brand color), the footer line (author, minutes, age), and "+N sources". Open several cover styles, especially the light ones (Gazette, Gallery, Index, Cinema): the new masthead rule is white and the masthead has a dark shadow, so look for a lost rule or a smudged masthead. Check the numbered cover lines (01, 02, 03) do not double up or shift the text on styles that already number their own lines. Look at a feed pull-quote and the "Developing" bar.

## 1.92 Pictures, covers, general finder, long reads — must verify on a real phone
- [ ] B100/B101 pictures: open the MakeUseOf story with the nine screenshots (and a few other how-to stories) on your phone, once with Wi-Fi and once on data. Every screenshot should be in the story, in order, each with its caption tied to it, none as a tiny thumbnail, no "Credit:" line floating loose. I reproduced the cause here (the backup reading service path threw away picture-only blocks, and lazy-load addresses were skipped) and it is fixed and tested on real MakeUseOf page source, but I cannot see your phone's network path. If a story still loses pictures, tap Share log and send me the "page read:" line for it.
- [ ] Verge: a Verge story that used to show "[Image: …]" as text now shows the picture or nothing. I could not find that exact text on the pages I fetched (they use plain figures), so it is fixed by general rule; please tell me if you still see it.
- [ ] B102 covers on your tablet and the Fold (unfolded): flip through all 25 styles in Settings → cover picker. Every picture should run the full width of the cover with the text above or below it. Real photos matter here (the test pictures were plain gradients); look especially at Journal, Gallery, Spotlight, Magazine, Broadcast, Plays, Fact and Rail.
- [ ] B99 (web cover-style dropdown): already fixed in 1.8x (the plain list is built from the same table as the picker); the live site has all 25. If you still see fewer, tell me the browser and I will look.
- [ ] B104: scroll the Daily on the phone and the tablet. Only the big lead and hero pictures should drift; all other cards hold still. Then find the MCU story card whose headline was cut off at the top; it should now show the whole headline (I could not match that exact card, so I tested every image card type with a very long MCU-style headline and with text enlarged).
- [ ] B103: open a long story with a section divider, and one with a "Related story" box: the small ornament above should be the tree mark, in a light and a dark theme.
- [ ] B10 general finder: it only steps in when the usual finder finds nothing or clearly less. On 156 real pages the general finder raised average recall against Mozilla Readability from 0.899 to 0.913 and precision from 0.904 to 0.914, with no page getting worse; 3 pages improved a lot, the rest are unchanged. If a story that used to read fine now shows extra junk (comments, sidebars), tap Share log: the log says "found by the general-purpose finder" when it is the new finder.
- [ ] B39 cinematic long reads, on the phone: open a long story with several landscape photos in Scroll mode. Check the full-width photos, the gentle drift (pictures should slide slightly against the text, never overlap it), the floating captions, the numbered display headings, and that scrolling stays smooth on your phone. On Android, watch for any ghost or doubled copy of text while scrolling (the cover once had that); if you see one, turn off Settings → Magazine and digest → Cinematic long reads and tell me. Also check a story with one picture, and a story with none.
## 1.91 Remaining opens — must verify on a real phone
- [ ] Colophon: Save a story as PDF and open the last page: oval gold badge, CYPRESS in gold letters, thin rule, "The art of staying informed.", one quotation (never a lone word on its last line), "This selection was made <date> · Get the app at cypressreader.com/app". Send a Kindle book in black and white and open the last page on the e-ink Kindle: all black, readable, quote and badge present. The quotation is one of the 116 in your quote bank, picked at random each time; export a few and check that none ends with a single word alone on its last line.
- [ ] Slogan: look at the Daily cover (Type), the PDF cover, the share picture, Settings → About and Help, the website (cypressreader.com), and the Headlines widget header when no edition name is set. No "Read what matters. Then stop." anywhere.
- [ ] Reader pictures: open the Big Think story at https://cypressreader.com/s/TRTHMbJ on your phone and your tablet, in Pages and in Scroll. Pictures and their captions sit in their own space, no text over a picture, nothing cut off at the right edge. (Fixed against a copy of that story's feed text; I could not load the live page because the site blocked this environment.)
- [ ] Covers: Collage, Italic mix and Plays look more like magazine covers (same headline face as Type). The fonts here are the real Google fonts only on a phone; I could only judge them with fallback fonts in the test browser, so please look at all 25 styles once. B77/B78 is a judgement call; tell me which still look wrong.
- [ ] Photo cards: on the Daily, headlines over bright photos are readable at a glance.
- [ ] Teach CyPress with New folder chosen puts the feed in the new folder.
- [ ] Read aloud: if the highlight looks early or late, Settings → Read aloud → Voice timing → Reset clears it.
- [ ] B26 (stutter in Deep reads and Sunday): not reproducible here at 4x slowed CPU (no slow frames), and the 1.79 fix is still in. Please scroll Deep reads and the Sunday issue on the Z Fold and say if it still stutters.
- [ ] Wording (B96): skim Settings, the Daily, the reader menu, a failed story load and the read-aloud messages for anything that still sounds off. Things to look at specifically: Saved's pick bar says Save as PDF; a story that will not load says "View the site in the app"; the loading line says "trying source 2 of 5"; the end of a story says "Turn the last page again to go on to the next story". The wording list is checked by an automatic test (copy_consistency).

## Preview: feed layout by pane width (branch preview/flagship-audio)
Must verify on the Fold (folded and unfolded), a tablet and a phone:
- Cards: image on top of every story; 1 column when narrow, 2 once the feed pane is about 475px wide.
- Single-site lead story: stacked (picture above headline) until the pane is about 640px wide, then a 55/45 side-by-side split; the headline never becomes a tall narrow column.
- Columns: 1, 2 or 3 newspaper columns with thin rules, depending on the pane width, at any display zoom.
- List: index rows with source, headline, one-line deck, time and a star.
- Stories saved with a cookie or privacy notice are cleaned or re-fetched when opened (try the Ars Technica Martin Shkreli story).
- Unfolded Fold (square-ish, under 720px wide): the left menu is about 188px wide.

## Preview 1.103: limited feeds, deal filter, reader cleanup
Must verify on the device and with real publishers:
- A deal roundup ("Save up to 20 percent on gift cards…") never appears in Tech, All Stories or a cover. Watch for real headlines wrongly hidden (for example "price drops to $5" in a market story).
- A paywalled feed (for example the Wall Street Journal) shows a small lock in the side menu; its stories show "Subscriber"; a feed of short teasers gets "Teaser" once stories have been opened.
- Add feed: typing a paywalled address shows the amber warning before you add it; a normal site does not.
- Manage feeds → "Purge limited feeds…" and the side-menu chip list the flagged feeds, with the reason, and remove only the ticked ones; Undo brings them back.
- Reader: affiliate notes and buy boxes are gone; "Read original on <site> ↗" opens the publisher outside the app.
- Subscriber-only stories are no longer pulled from the Internet Archive.

## Preview 1.104: Fold reader and feed fixes
Must verify on the Fold:
- Every story opens on page 1 (header 1 / N); only the Continue reading row resumes.
- Wide reader: page 1 left column holds the picture, kicker, headline and byline; the text and drop cap start at the top of column 2 with nothing above them.
- Opening and closing a story: the side menu stays the same width behind it, no floating picture, a quick fade. (The close fade uses the browser's page-transition fade, which needs checking in the Android app.)
- Folder title (Tech) is not cut off at the top; Cards never show three across in a narrow pane.
- Engadget and TechCrunch stories: no "may receive a commission" line, no bare "Image Credits:" line.

## Preview 1.105
- Wide reader, page 1: picture, kicker, headline and byline in column 1; story text and drop cap start at the top of column 2 on every story (check a TechCrunch story with no standfirst and a BBC one with a bold standfirst). If "At a glance" cannot fit beside the picture it is left out on that page.
- Cards in a narrow pane: never three across.
- A single site or a folder opens straight onto its stories in Card and List views (no tall "Section" banner).

## Preview 1.106 (branch preview/polish-106)
Must verify on a real phone / the Fold:
- Android: the launcher icon is the tree crest (deep-green frame, tinted version on Android 13+) and the app starts from it after updating over an older build that had another icon chosen. Share-to-CyPress still works. No icon picker in Settings.
- Wide reader: swipe through a long story; no blank page, no half-empty column; page 1 column 2 starts with the story text; "The story so far" sits a few paragraphs in.
- Settings → Appearance & Theme: Dynamic | Paper | Obsidian switch, the photo-color toggle, and the advanced palettes (renamed: Tempest, Bastion, Synapse, Apex, Strata, Eclipse, Aether, Neon, Scarlet Dawn, Duel, Paragon). A saved old choice (for example the former Highstorm) keeps its look under the new name.
- Pull quotes and story endings look clean; no ornaments.

## Batch 2 (preview/polish-106): half-folded foldable
Must verify on the Fold: open a story and half-fold the phone like a laptop (tabletop). The story text should sit on the top half and the page controls on the bottom half, and it should follow when you fold or unfold. (Tested here only with a simulated two-segment screen.)

## Batch 3 (preview/polish-106): reading experience
Must verify on a real phone: open a story and leave the phone idle past the screen timeout (screen should stay on; lock/unlock and switch apps, it should release and re-acquire). Scroll a long story in Scroll mode: thin line at the top fills left to right; no line in paged (Folio) mode. Android 13+: with themed icons on, the app icon is tinted (new monochrome icon); long-press the icon and see The Daily shortcut (may need reinstall of the web app / APK).

## Batch 4 (preview/polish-106): tactile
Must verify on the Fold: (1) fully open inner screen, Scroll mode: picture keeps its shape, text shows; half-fold like a laptop still splits the story (top) and controls (bottom). (2) Feed card swipe: right = Read/Unread (green), left = Save/Unsave (gold); a small vibration tick when you pass the release point. (3) Split screen with a notes/messaging app: drag a card with a mouse or S Pen and drop; title and link arrive (touch long-press keeps the quick menu). (4) Stories whose first letter is A, T, V or W: the big first letter sits close to the text.

## Mode switch (preview/polish-106)
Must verify on the Fold (inner screen): open a story in Scroll, switch to Pages, then back to Scroll (also with a half-fold and unfold in between): picture keeps its shape and the text is all there.

## Batch 5 (preview/polish-106)
Must verify on the Fold/phone: switch Paper > Obsidian > Midnight: the status bar colour follows immediately with no one-step lag. Settings > Reading > Focus reading: on/off in both Scroll and Pages; check the page count still looks right and highlights/read-aloud still work.

## Focus reading fix + read-aloud after leaving a story (preview/polish-106)
Must verify on a phone (web app and APK): Focus reading on: text flows in normal lines, in Scroll and Pages. Start Read aloud, press Back to the feed: audio carries on and the floating pill shows; pause/resume/stop from the pill; browse and open another story (the old audio stops). Web app only: audio may still stop when the browser hides the page or the screen locks; that is the browser, the APK is the reliable case.

## Read aloud with Focus reading; back while listening (preview/polish-106)
Must verify on a phone: Focus reading on + Read aloud: words are spoken whole and the highlight follows them. Start Read aloud, then Back / edge-swipe: the story closes straight to the feed, audio carries on, the pill shows, and no prompt or picture view appears. If a prompt still shows, note its exact wording and which app draws it (it is not from CyPress).

## Batch 6 (preview/polish-106)
Must verify on a phone: (1) read aloud, back to feed, tap Play on the pill: the story opens and audio resumes, nothing else opens. (2) Notices appear top-centre as a pill with a small vibration on Save; check it clears the status bar/camera cut-out and is tappable for Undo. (3) Pull to refresh: fill follows the pull; stronger tick at the threshold. (4) Sync on: go offline, save/mark stories, go online: sync runs by itself within a few seconds. (5) A busy feed with no reads for 30 days shows the pause suggestion on All stories (feeds get their 30-day clock from the first time this version runs).

## Swipe on text stories + resume from the pill (preview/polish-106)
Must verify on a phone: in every feed layout (cards, list, Daily, wire/columns), swipe a text-only story right (Read/Unread, green) and left (Save/Unsave, gold) with the tick at the release point; horizontal strips still scroll normally. Read aloud 2-3 minutes in, Back, Pause on the pill, Play: the story opens and speech continues from the same spot with the highlight on that word.

## Swipe release on text rows (preview/polish-106)
Must verify on the Fold/phone, in every layout: swipe a text-only story left past the gold mark and let go: it saves (toast + star); right past the green mark: read/unread toggles; a short swipe does nothing. If it still does not act, note which layout and which row type.

## Batch 7 (preview/polish-106): Daily podcast player, status strip, exports
Must verify on a phone (APK for background audio): (1) Daily cover: status strip reads "N stories left • ~Xm ⌄" with Play Daily on the right, readable on light and dark covers; tapping the left side opens the drawer, tapping Play Daily starts the Daily without opening it. (2) The dock appears above the tab bar; headline/publisher, play-pause, back 15s, previous/next story, thin progress line. Tap it: chapter drawer with scrubber (ticks at each story), queue, speed 1x/1.25x/1.5x/2x. Seek and jump keep the read-along highlight when you open the story ("Open this story"). (3) Lock screen / Bluetooth: play, pause, next, previous, seek bar. (4) Leave the app for several minutes: it keeps reading through all stories. (5) Frosted panels on Daily covers and featured cards: text readable over dark, bright and busy photos. (6) Export a PDF and an e-book to an e-ink reader or viewer: type size/spacing, pull quote, footers.

## Batch 8 (preview/polish-106): store compliance, player look, one Share
Must verify on the APK/phone: (1) Share on a story (card menu and reader menu): the share sheet gets the card picture and a message "Read this in CyPress: <link>" (APK: new native text field with the picture); in Messages/WhatsApp the card shows without a second link preview. No "Gift this story" anywhere. (2) A paywalled story shows only its preview plus the link to the original (no hidden text appears). (3) Daily player: thumbnail in the dock and list, 2px top progress line, Now Playing sheet blur/aurora, equalizer on the playing row, two-column layout on the open Fold.

## Short share links (preview/polish-106)
Must verify on the APK/phone: Share a story with Settings > Sync and Backup > Shorten shared links on: the message reads "Read this in CyPress: https://is.gd/..." next to the card; the Share button shows a spinner briefly. Switch it off, or go offline/airplane mode: the message carries the publisher's own address. Check the short link opens the CyPress share page (uses the live site worker, docs/worker/SHORT-LINKS.md).

## Halcyon theme (preview/polish-106)
Must verify on the phone: Settings > Look > Halcyon. Light phone shows cream paper with a green masthead; dark phone shows ink-green with brass. Switching the phone's dark mode while the app is open flips it. Check small text (source labels, times, drawer, Daily player) is comfortable outdoors. Cormorant Garamond headlines need a connection the first time they load.

## Phone polish (preview/polish-106)
Must verify on the phone/APK: story cards at 190px minimum width (check a narrow phone shows sensible columns); reader buttons easy to tap and the bottom of the page clear of the gesture bar; the lead picture is shorter so text starts sooner; the installed app / browser top bar is deep green (the preview site still shows its orange preview marker on purpose).

## Homepage live demo (docs/demo.html)
Must verify on a phone and a desktop browser at cypressreader.com: tap "Try it live" in the phone frame; it opens The Daily with made-up stories; tapping a story opens the reader with text; All stories shows picture cards; no Settings or Add feed; any outside link says "This is a demo"; "Close the demo" returns to the picture. Check it does not change your own web app data (open cypressreader.com/app before and after). Light and dark follow your device.

## Tablet page for phone visitors (docs/tablet.html)
Must verify on a real phone: on cypressreader.com under the phone demo, tap "See the tablet layout, live"; the page opens with the tablet layout (sidebar and columns) shrunk to fit; rotating sideways makes it bigger; pinch-to-zoom works and does not trap scrolling; "Back to the site" returns home. Also check it on an iPhone (Safari) and an Android phone (Chrome).

## Batch 1.107 (preview): location and sunset removed, Daily and All Stories tidy-up
Implemented, unverified on a phone. Must verify on the APK/phone:
(1) **No location anywhere.** After installing the new APK, App info > Permissions must not list Location, and no location prompt may appear in Settings, the Add dialog or "Near you". (The permission lines are gone from both native manifests; this needs the next APK build to take effect.)
(2) **Near you.** Add a feed > Near you: type "Leeds", "Lyon, France", "Pune", "Sydney NSW"; Find news (or Enter on the keyboard) shows Google and Bing results in the phone's language; Add puts the feed in a "Local" folder; "Save to my places" keeps the place (up to 10), Remove forgets it, saved places survive closing the app.
(3) **Light or dark.** Settings > Look: no "After sunset", "Weather in the sky" or "Exact sunset time" rows. "Light or dark" has As the theme is / Always light / Always dark / Follow my phone. Anyone who had After sunset on should land on Follow my phone. Dynamic look has no "Match daylight".
(4) **Search box.** Tap Search at the bottom, type nothing, close the keyboard with the keyboard's own hide button, then scroll: the box should go away. Also: close the keyboard, then tap The Daily or All: the box should go away. (Uses the on-screen keyboard height; cannot be checked on a desktop.)
(5) **Long press.** Press and hold on a feed in the sidebar, on settings labels and on buttons: no text highlights. Reader text and text boxes still select.
(6) **Pull to refresh.** The growing tree sits in the middle of the top bar on a phone, with the bar's own color behind it (check Halcyon and a light theme), and the small leaf by the title stays hidden while it shows.
(7) **Feed settings on a phone.** "Refresh this site" shows the full-width choice under its name with "Check less often to save battery" under it; Stop following says what it does; the confirmation reads Remove and "You can undo this right after or add it back later."
(8) **Feed text size and Story card size.** Compact/Comfortable/Large changes The Daily's headings too; Story card size buttons read Compact, Medium, Large and the headline grows with them.
(9) **ABC News.** Removed from the starter list (it showed no stories on the phone).
(10) **Shared-link page** (docs/s.html): open a real shared link on a phone; it should be green and brass, show the tree badge and read "CyPress Reader". The worker in docs/worker/share-worker.js changed (preview picture and names), so it has to be pasted into Cloudflare again before the short links show the new wording.

## Reader blank column, row headlines, tall photos (preview, 1.107)
Implemented, unverified on a tablet: (1) open stories with a very long headline on a tablet in Halcyon dark (e.g. a TechCrunch story): the headline should be the narrow serif at a moderate size and the text should start right after the byline, with no empty column. I could not reproduce the blank column here, so the fix (letting a tall header run into the next column) is a best guess; send a screenshot if it still happens. (2) The Daily on a tablet: row headlines show in full, no tall stretched photo cards, All Stories column headlines are not oversized.

## Polish pass (preview, 1.107)
Implemented, checked in a desktop browser only for: reader header across the top on a tablet, the Well grid staying on screen, the solid Daily tab bar. Not checked on a device: rank-badge spacing in All stories "Also new", the cover edition line spacing, Settings cover previews, the Quick looks fade at the right edge, the stories-left pill chevron, the vertical spine text on wide screens, the "Loading the full article" note going away once text shows, and the "Filed under" tags no longer showing "Read". Also check justified text breaks long words with hyphens on the phone.

## The Well on tablets (preview, 1.107)
Implemented, unverified on a tablet: The Well ("Pictures from your sites") now uses equal picture frames. Check at about 780, 1000 and 1100 px wide (or a real tablet), light and dark: no single tall portrait setting the row height, captions line up, and nothing runs past the screen edge. Expected: two columns (3:2) below 1000 px, with a wide first picture when there are three; three or four equal 4:5 columns from 1000 px.

## Preview batch 2 (1.107): quote link, reader page view, Why it matters
Implemented, checked in a desktop browser (touch tap, 820/1100/390 px) but not on a real device: (1) Daily quote: tap anywhere on the big quote; it opens that story. (2) Reader on a tablet with a photo story: page 1 shows the title block in the left column and the text in the right column from the top (no page that shows only a line or two at the bottom); the title block no longer spans the full width. (3) Stories that "do not load in full": FIXES.md 13 is probably the same bug as (2); if some stories still show only a short text, send the publisher names. (4) "Why it matters" box above the text: check light, dark, a high-contrast theme and Halcyon, at small and large reader text sizes; it must not show when the article starts with the same sentence.

## Reading sheet (FIXES 17, preview 1.107)
Implemented, checked in a desktop browser (390 and 820 px) but not on a real phone. In an open story: (1) tap the round "Aa" button at the bottom right or the "Aa" in the top bar: a short sheet slides up, the story stays visible above it. (2) Theme, Font, Focus reading, Text size, Reading style and Line spacing all change the story live and match Settings. (3) Close with the X, Escape, a swipe down on the top of the sheet, or by tapping the story. (4) With the mini-player showing, the button and sheet sit above it. (5) Large system text sizes: nothing clipped. (6) TalkBack: choices read as selected / not selected, focus returns to the button you used.

## Hide the side bar on tablets (FIXES 20, preview 1.107)
Implemented, checked in a desktop browser at 768, 900 and 1100 px but not on a real tablet or fold. Settings → Look → "Hide the side bar": Never (default), When held upright, or Always (phones are not affected). Rotating the tablet should hide or show it by itself in "In portrait or on a square screen" (also a fold opened flat). With it on, feeds, The Daily and All Stories use the whole screen. A small "Feeds" tab on the left edge, or a swipe from the left edge, slides your feeds over the page; Escape, the X, or tapping the page closes it. Check: portrait and landscape, a fold open and half-folded, Back gesture does not trap you, TalkBack cannot reach the hidden side bar, the Daily tab bar spans the full width.

Side bar update (FIXES 20): with the side bar hidden, the menu (three lines) button at the top left opens your feeds; the old "Feeds" edge tab is gone from list screens (it stays inside an open story). About 4 minutes after launch, on a big screen with the setting on Never, a one-time tip offers "Hide it" (sets Always). Check on a tablet and a fold: the tip does not appear over an open story or dialog, appears only once, and the hamburger is reachable with TalkBack ("Feeds", expanded / collapsed). Tapping the folder arrows, color dots or × buttons in the open side bar must NOT close it (only picking a feed or section does).

## Tablet room: bigger lead headline + Large print (FIXES 21, preview 1.107)
Must verify on a real tablet. (1) Headlines and Today: on a tablet 900 px or wider the lead story's headline and summary are larger (they grow with the width, and still follow Story card size). Check a long headline does not overflow the photo card, held sideways and upright, with the side bar shown and hidden. (2) Reader: the "Aa" sheet has a new Large print switch (text 24 px, roomier lines; turning it off restores your earlier size and spacing). Check pages do not cut text mid-line at Large print on a tablet and on a phone. (3) Very wide screens (1200 px and up): the reader's page area is capped so lines stay readable.

## Tablet list: two columns, whole-word summaries, tinted picture slot (FIXES 22, preview 1.107)
On a tablet / unfolded Fold, All Stories in list view (and the Daily rows): with the side bar hidden or on a screen about 900 px wide or more, rows should sit in two columns; section headings span both. Row summaries end in "…" instead of being cut mid-word. A row whose picture is slow or missing shows a tinted block (or the brand letter) instead of a blank gap. Check phones still show one column. Implemented, unverified on a real device (checked here only with sample stories at 1080 and 1440 px).
Part 2 (same entry): on a tablet, a story card with its picture above the headline (Wild Card, wire "Cards" view) has a picture no taller than about 170 px, and the pinned section name under the title bar is a slim strip. Check on the Fold that the pinned name is still readable and does not cover the first story. Unverified on a real device.


**Pure Black theme + side-bar tip (2026-10-19):** on the phone, pick Pure Black (Settings → Look, Essentials) and check the background is true black and text/labels are readable; with Follow my phone set to a light phone it should fall back to Light. On a tablet, tap "Hide it" in the one-time tip and check the side bar hides only in portrait.

**FIXES 23 (2026-10-19):** on the tablet, Compact: the first (lead) story should be a short row with a small picture, not a tall empty box. Medium/Large: no source name hidden under the picture of 3-up or feature cards (picture used to grow over it). Reproduced and checked with test pictures in a desktop browser at 800-1280 px; not seen on the real tablet yet.

**FIXES 24 + Aa buttons (2026-10-19):** (1) In a story, the ... menu starts with Text and appearance; it opens the same bottom sheet, and Esc/close returns focus to the ... button; there are no Aa buttons in the bar or floating. Check on the phone and tablet. (2) Tablets: a story alone at the end of a row stretches across it; wide pictures crop toward the top third; source names are 11.5 px. Checked in a desktop browser with test photos only.
**FIXES 25:** feed lead ("Cover story"/"The lead") picture should span the full column in Cards view on a wide tablet.

**FIXES 26:** on the tablet, a story with no picture beside picture stories (Cards view) shows a tinted tile with the source's first letter at the picture height. Seen only with test data in a desktop browser.

- **Near you "Added" bug (preview):** with one Google/Bing News place already in your feeds, search a different place in Add a feed → Near you. It must show "Add", not "Added to …". Old cause: `nUrl` dropped the `?q=` part, so all searches looked identical.

- **Bug-hunt fixes (preview):** (a) All Stories pills (Smart / Top stories / Quick reads / Deep reads) centered on tablets; (d) reader: "Loading the full article…" disappears once the text shows. Check on tablet and phone.

- **Empty space in short card rows (preview):** on a tablet/wide screen, a row with only two or three picture cards (strip or three-across block) now fills the width instead of leaving the right side blank. Check All Stories, Smart view.

- **Blank right half in Cards view (preview):** in All Stories → Smart with Cards view on a tablet, a short row of picture cards (2 or 3 cards) should now stretch across the width instead of sitting in the left half. Cause: the card rows used "as many 190 px columns as fit" and left empty columns. Now empty columns collapse (`auto-fit`) and the short-row filler also runs on these rows. Unverified: could not reproduce the exact row from the demo data.

- **Return-to-feed stall (preview):** with a big feed (hundreds of stories), opening a story and going back should no longer freeze for a moment. Cause: the 0.15 s cross-fade used on close took a snapshot of the whole page. It is now skipped when the feed has more than 40 cards on screen (small lists keep it). Check on the phone and in Chrome.

- **Return-to-feed, part 2 (preview):** read part of a story (scroll it a little), then go back to All Stories. The feed should not redraw or flicker; the story's small progress bar updates in place. Daily and other views still redraw as before.

- **No fade when closing a story (preview):** going back to the feed is now instant (no cross-fade between the story and the feed). Check there is no stutter or flash, in Chrome and on the phone.

- **Same place after going back (preview):** scroll a long way down All Stories, open a story, go back: the story that was at the top of the screen should be at the same spot again, even if pictures loaded or the list moved meanwhile. Scrolling yourself right after returning cancels the correction.

- **Cookie text in "Why it matters" (preview):** open the Ars Technica story "Disney found a way to buy Character.AI without buying its lawsuits": the box should no longer contain cookie-banner wording (or should not show at all).
- **Debug note (preview only):** add `?dbg=1` to the preview address to see a small black note each time the whole feed is rebuilt (count + time). Use it while opening/closing stories to see whether a rebuild happens when cards move.

- **List no longer jumps while scrolling (preview):** All Stories (Smart, Cards view): scroll down and back up, open stories and return. Cards should stay put (no sliding, no sudden jumps). Cause: lazily drawn cards (`content-visibility:auto`, guessed 260 px) changed height when they scrolled into view; turned off for `#grid.wire`. Watch for slower scrolling on the phone; if so, tell me.

- **Feed no longer squeezed while a story is open (preview):** on a mid-width window or tablet (roughly 500-900 px wide, not split view), open a story and go back: the list should return at the same height and spot with no flash. Cause: while reading, the sidebar column came back and squeezed the hidden feed to ~220 px, so the whole list re-wrapped twice. Now the feed keeps its width (`--mw`, `rdFreeze`).

- **Page turn (curl) like Google Play Books (preview, confirmed by the user on a tablet):** paper rolls over a moving fold, follows the finger, settles slowly after letting go, both directions. Still worth a check on a low-end phone and a long story with pictures (the plain flip is used for Reduce motion, 400+ pages, many pictures).

- **Page turn adapts to the device (preview, after 1.112):** in the APK the curl was not smooth on the user's tablet. Now it starts with fewer slices (20) and, if turns run under about 38 frames per second, it automatically uses fewer slices and finally the plain flip, remembered on the device. Check on the tablet: turn pages a few times (tap and drag); it should get smoother within a few turns. If it ends up on the plain flip, tell me: that means the tablet is too slow even for 8 slices and I need to cut the cost another way.

- **First page turn no longer hitches (preview):** in 1.114 the first one or two turns after opening a story dropped frames (up to 120 ms). The app now prepares the turn quietly about 3 seconds after a story opens. Open a story, wait a few seconds, then turn the page: the first turn should be as smooth as the later ones. Also check that turning pages in the first 3 seconds still works, and that nothing flickers while you read.

- **New page turn (1.116, confirmed by the user on a tablet in the browser):** check in the APK on the tablet and on a phone: turn pages by dragging slowly, flicking and tapping, both directions. Look for smooth frames (no tearing or blank patches), the bubble before the flip, and a soft landing. If it stutters on a phone, the app steps down to fewer slices automatically; tell me which phone.

## Audit batch 1 (unverified)
- Android: share a story/backup, wait 2+ days (or set the phone clock), confirm old files in cache/share are cleared.
- Reader: open a story that needs the full article; the loading line should count "trying source 2 of 4" etc.
- Feed with a video: video card still shows and plays.

## Audit batch 2 (unverified)
- Web: open /app/?view=today and /app/?view=brief once online; DevTools > Application > Cache shows one /app/ page, not one per shortcut. Go offline, reload a shortcut: app still opens.
- Restore a backup made with your own relay: relay address shows in the confirm box and is kept. A backup with an http:// relay: relay is dropped.

## Step 0 measurement (unverified)
- Use the app for a day (include a cold open in the morning, tap Daily stories straight away). Settings > Copy diagnostics, paste it: "Story opening" shows ready/stored/network counts and times; "Preload" shows netKind, connection.type and the cap. If connection.type is undefined and netKind is unknown, the Fold is capped at 6 stories.

## Share = link only (unverified)
- Android: open a story, Share. The share sheet should offer text "Read this in CyPress: https://cypressreader.com/s/..." and no picture. Send it to Discord/Messages/WhatsApp: the app's own preview should appear once, and the link should open the CyPress page with "Read the full story".

## Settings reorganized (unverified on device)
- Settings on phone and tablet: Feeds and Stories holds Manage feeds and Import or export feeds; Downloads and Storage holds Get stories ready, Wi-Fi, offline, back issues. Android: Morning pack and Pack time show under Downloads and Storage.
- Turn Story alerts, Morning pack, Keep back issues, Daily digest off: their extra rows (keywords/Test, Pack time/Open, days, edition) disappear; on: they return.
- Switches look like real switches, flip with a tap, and TalkBack still reads On/Off.
- Shorten shared links is under About and Help > More Options > Sharing.

## Search button stays pale (unverified)
- Halcyon (and other dark-header themes) on a phone: tap the magnifier, then the search box opens; the round button keeps the header color (no pale circle). Also check the other round header buttons after a tap.

## Daily section headers (unverified on device)
- Halcyon light and dark, phone and tablet: each Today section shows trees with a sun (morning) or moon (evening), the VOL/number/No. row, the big caps title and the small tagline. Check long titles wrap and nothing is clipped; check the "In this issue" links still jump to the right section.

## Theme renames and Light/dark tiles (unverified on device)
- Settings > Look and Layout: Light or dark is the first thing on the page. Tap Phone, Light, Dark, Theme: the app changes at once, the caption changes, TalkBack reads it as a selected option. Arrow keys move between tiles.
- Advanced Color Palettes > Plain & Simple: Cypress first, then Light & Dark, Black & White. Black & White + Dark gives a true black page.

## Settings search and folder switch (unverified on device)
- Settings search: type "make text bigger", "dark mode", "stop notifications at night", "too much mobile data", "add a website"; the right setting is first or near the top.
- Theme by folder: switch it off, the folder looks go away; switch it on, they return.

## Settings decluttering (unverified on device)
- Every Settings page: the common settings are visible, the rest are under Advanced. Open Advanced on Look, Reading, Feeds, Downloads: nothing is lost, Reset this section is at the bottom of it.
- Battery and Motion: Custom shows the seven detail switches; Full, Calm or Off hide them.
- Settings home: each row shows its current value.

## Settings audit pass (unverified on device)
- Downloads and Storage > Pictures: Show all / Save data on mobile / No pictures. No pictures hides every photo; the other two bring them back.
- Settings > Look > Advanced shows The Daily group (Trending strip, Must reads); Reading > Advanced shows Websites and Moving between stories; Feeds > Advanced shows Filtering, Adding sites, Kindle.

## Front page style and magazine group (unverified on device)
- Look > Advanced > Front page style: Varied, Classic, Quiet each change the front page at once (Varied is the default).
- Reading > Advanced > Magazine look: turn Magazine touches off; Photo pages and Feature spread disappear.

## Read-aloud sentence highlight (confirmed better on Samsung Z Fold; still try a second voice)
- Samsung Z Fold, Android app: open a story, Listen. The whole sentence being read is shaded and moves on to the next sentence when the voice does, on every voice you try (Samsung, Google). No single-word marker any more in the app.
- Check the voice does not sound choppier than before (each sentence is now its own spoken piece). The page should still scroll or turn by itself.
- Browser (Brave): same, after about two seconds if the voice sends no word timings.

## Cheap fixes from the diagnostics (unverified on device)
- Plugged in on Wi-Fi: Settings > Copy diagnostics shows "cap 60 of 40" (it was 40 of 40); stories prepared goes above 40.
- Open a story, switch apps for a minute, come back: Copy diagnostics no longer lists a huge wait for that open.
- After a refresh where many feeds failed at once (e.g. a Wi-Fi switch), most of them recover on their own about 15 seconds later.

## Stored-story budgets (unverified on device)
- Settings > Downloads and Storage: Keep 50 / 100 / 200 ready. Copy diagnostics shows "saved N · today N · rolling N of 100".
- Save a few stories, use the app for a day: saved and today never drop; rolling stays at the chosen number and the oldest (read ones first) are replaced.
- Turn on "Fill up only while charging": unplugged on Wi-Fi it stops at 50; plug in and it fills up to your number.

## Page turn: book curl in every story (unverified on device)
- Open a short story (about 5 pages) and a long, picture-heavy one in the same session and turn pages in both: every turn is the bowed book page, never the old flat card. Turn forward and back.
- Settings > Copy diagnostics shows a "Page turns" line, e.g. "strips default · flat here no · last 12: curl 16, curl 16 ...". If a story ever turns flat, the line says why (too heavy, slow on this story, reduced motion).
- A very heavy story should show fewer strips (e.g. "curl 8") rather than "flat". Send me the Page turns line if you still see a flat turn.

## Page 1: no empty column before the story text (unverified on device)
- Open a story with a picture and a "Why it matters" box on the Fold (two pages side by side): the story text starts right under the box on page 1, no big empty space and no need to turn the page first.
- Stories without a box, or where the box fits under the picture, still start the text at the top of the right column.

## All stories: New tag, magazine look, quote cards (unverified on device)
- Pull to refresh on All stories until the "N new stories - tap to load" pill appears, then tap it: the list re-ranks, scrolls to the top, and the stories that were waiting show a small "New" tag. Switching to another list clears the tags.
- Phone: lead cards are taller with a bigger headline; photo cards show more of the picture while the white text stays easy to read on bright photos; cards with no picture show a faint big initial behind the headline.
- Section headers (Last hour, This morning ...): story count sits above the title, a short bar under the line. Check the pinned header while scrolling is not too tall.
- A date heading ("Thursday, October 22") sits under the filter chips. Top stories / Quick reads / Deep reads keep their own headings.
- About every fifth card on the phone can be a centered quote card with "Read the story": tapping it opens the story. No quote cards on a tablet or wide window (by design). Look for double quote marks or odd cut-offs.
- Light, dark and a few themes (Cypress, Black & White) still look right with the above.

## Short sites read ahead first (unverified on device)
- Add a site whose feed only carries a few lines (a teaser feed), refresh, then on Wi-Fi leave the list open for a minute: its stories should open with the full text ready (no wait). Settings > Copy diagnostics slow-open counts should not get worse.
- Paywalled sites are not fetched ahead beyond what the app did before.

## Tracking tags removed from outgoing links; Short sites first switch (unverified on device)
- Open a story whose link has "?utm_source=..." (most newsletter-style feeds), then "Open in browser" / "Open the original story": the address in the browser has no utm_/fbclid tags. Share a story as a plain link (turn off short links): the same. Links with other parameters (a search term, an id) are left alone.
- Settings > Downloads and Storage: "Short sites first" is on by default, greyed out when "Get stories ready in advance" is Off, and has its own spoken name for a screen reader.

## Slow story: "Read it on the site" after 10 seconds (unverified on device)
- Open a story from a slow site (9to5google, lifehacker, The Atlantic were slow in the 2026-10-22 diagnostics). While "Loading the full article…" counts the seconds, after 10 seconds a "Read it on the site" button appears next to it. Tap it: the site opens inside the reader (same as the globe button), and the text version is still reachable with the same button.
- A story that loads in under 10 seconds never shows the button.

## Junk button hides a whole box (unverified on device)
- In a story that has a sign-up or promo box (a heading with a bullet list under it), long-press the heading, drag the handle down to the last bullet, then tap Junk: the whole box disappears ("Hidden. Thanks...") and Undo brings it back. Before this fix it said "Could not find that block" unless you selected a single bullet.
- Selecting most of the story and tapping Junk shows "That is too much of the story to hide" and hides nothing.

## Junk hides the whole box; many more sign-up phrases (unverified on device)
- Long-press ONE word inside a sign-up box (heading + bullets, a promo card) and tap Junk: the whole box goes in one step, Undo brings it back. A stray line in the middle of the story still hides just that line.
- Open stories from a few sites that have sign-up boxes, account prompts, "Already have an account?", "Thanks for reading ... Subscribe for free", Medium member boxes, "Listen on Spotify" rows: they should be gone. Tell me about any story paragraph that disappeared by mistake (send Settings, Junk log / the story link).

## Stubborn story: slow routes now start alongside the search (1.125, branch)
- Open a story from a site that blocks the app. Expect: no flash of the "Couldn't get the full story" message, one wait, then either the full story or the final message with a **Try again** button.
- Total wait should be shorter than before (was: syndication search up to 34 s, then 30 s more).
- At 16 s the loading note no longer says 'Blocked' with a Try again button while routes are still running; it says the app is still trying other routes. 'Try again' appears only when everything has failed.

## Feed descriptions, Preview and shorter setup (1.125, branch)
- Setup step 2: each topic shows 8 sites with a one-line description, the first 3 ticked, 'Show N more' below. 'Add the first 3' replaces 'Add all'. Check on a phone that two topics fit without a wall and that the tick circles stay readable.
- Add a feed > Browse topics: well-known sites show a description; 'Preview' (was 'How often does it post?') shows how often and the 3 latest headlines. Needs real network: try a site that blocks the app and confirm 'Couldn't check this one'.
- Not done: search box inside setup step 2; sites outside the first 8 of each topic have no description yet (they show their address).

- [ ] Setup step 2 search box: type a site name (e.g. "scientific"), tap a result, clear the box; the topic lists return with the pick kept and the count right. Check the keyboard doesn't cover results on a phone.

- [ ] Magazine pass 3 (side preview): Saved opens with a photo masthead and mixed layouts; a search/topic page has a photo masthead; lead photos show a small "Photo: name" only when the feed gives a credit; a big-number card appears in long lists; section underline colors vary. Check text is readable on every masthead photo, in light and dark themes.
- [ ] Settings > Magazine and digest > 'Photo magazine look (testing)': turning it off puts feed, folder, Saved and search pages back exactly as before (no photo cover, no full-width picture story, no colored bands, no credits, no big-number card); turning it on brings them back without restarting.
- [ ] Scroll a long feed or folder page at normal speed and fast: full-width picture stories should already show their photo as they come into view (no plain colored block, no pop, no flicker). Compare with the switch off.

- [ ] Daily return speed (2026-10-23): open a feed, then tap The Daily in the menu. The menu should close at once and the Daily appear right after, not 2 s later.
- [ ] Daily page cache (2026-10-23, side preview): feed -> The Daily should reopen fast with no cover flicker; mark a story read or pull to refresh, then reopen: it must show the change (fresh build); scroll to the bottom of a restored Daily: more sections must still load.
- [ ] Deep reads tile view (2026-10-23, side preview): All Stories > tiles > Deep reads shows a mix of big cards, pairs, strips, quotes and a number card, each with a minutes badge; check phone and tablet, and with Compact card size (old list).
- [ ] List view variety (2026-10-23, side preview): in list view every 9 rows has two big-picture rows and a quote row; check feeds, folders, All Stories tabs and Saved; Compact card size should stay plain rows; tap, star and keyboard still work on the new rows.
- [ ] List view pairs, day headings and picture fade-in (2026-10-24, side preview): two small pictures side by side every 5 rows, day headings in date-ordered lists, pictures easing in; check no empty gaps while pictures load and nothing looks stuck faded.

- [ ] (branch magazine) Cards with no picture: no faint letter, no empty top; ordinary ones have a bigger headline; the opener card shows the strongest sentence as a brass-edged pull-quote. Also summaries from feeds that run two paragraphs together now keep a space ("fraud. Federal"). Check Guardian/AP stories in All Stories, Cards and Columns views, light and dark.

- [ ] (branch magazine) Tidy-index list view: every list row is the same plain row (no big first row, no picture pairs, no quote rows), small spaced-caps day headings, the same day layout for All Stories/folders as other lists. Tile view unchanged. Check list view in All Stories, a folder, Daily tabs; light and dark.

- [ ] (branch magazine) List view: brass dot on stories you have not opened (read ones keep the existing dim); day headings show "4 of 12 read" once you have read some (counts update when the list redraws). Check dot alignment with the source line and the heading count on a phone, light and dark.

- [ ] (branch magazine) List view page: greeting line, "In this list" contents with numbered chapters (All = by folder; folder/smart folder = by feed; one feed = by section or day), "In brief" paragraph after the 4th story, Quick vs Long reads after the 10th. Only with 8+ stories; Saved/Search stay plain. Verified in a desktop browser with demo data (jump scroll, brief). Not verified: Quick/Long block (needs stories with reading times), real folders, phone feel, dark themes, screen reader on the contents buttons.

- [ ] (branch magazine) List page: tap a chapter heading to fold/unfold it (caret turns, In brief inside it folds too; fold state lasts until the app is closed). Check on phone: tap target size, screen reader says expanded/collapsed.

- [ ] Story banner (2026-10-24, branch magazine-sections): open the same long story (e.g. a Cloudflare blog post) 5 times; the "Couldn't get the full story / Trying another way" banner must NOT appear when the full text is shown. Daily "Also in this issue" must not repeat cover/front-page stories.

- [ ] "Teach CyPress" (2026-10-24, branch magazine-sections): Add > paste wondermind.com > Teach. Expect a list of real story headlines (not menu items), a feed named "Wondermind" with pictures, and no story marked new again on later refreshes. Needs the real phone/APK for fetch reliability; try one more site with no feed.

- [ ] Teach preview (2026-10-24): after Teach, a dialog shows the found stories with pictures and a "Put it in this folder" menu (with New folder). The feed must land in the folder you pick.

- [ ] Teach + sitemap (2026-10-24): teach emergencemagazine.org; the dialog shows "Also check the site's sitemap". After adding, the feed should list stories with real dates (not only the homepage ones), titles and pictures filling in over the first refreshes. Check the feed still loads when a site has no sitemap.

- [ ] Find feeds on the web (2026-10-24, branch): Add a feed > type a feeling or topic (happy, calm, birdwatching); the web results appear by themselves, and for topics the catalog covers (tech news, android) a "Search the web" row is offered. Expect "From the web" results with "about N stories a day · newest Xh ago" (filling in within a few seconds), quiet feeds marked "Quiet: no new stories since …". Needs the APK (Feedly has no browser access, the browser relays often fail). Check Add works from these rows and the privacy page line is present.

- [ ] Phone app no longer uses public relays (2026-10-24, branch): with a few slow or blocking sites, refresh on the APK. Feeds should still load straight from the sites (a blocked one may fall back to rss2json/news search as before). Check Settings > Feed health for any feed that loaded before and now fails.
- [ ] Web app offline (2026-10-24, branch): open the web app once, go offline, reopen: the app opens from the saved copy; on a very slow connection it opens within ~4 s.
- [ ] Feeds only re-download when changed (2026-10-24, branch): on the APK, refresh twice a minute apart (not pull-to-refresh). Feed health for a big site (e.g. a WordPress blog) should say "unchanged since the last check" on the second refresh and keep its stories, not show "Not loading". If every feed turns to "Not loading" after the second refresh, the Android HTTP bridge mishandles 304 replies: revert the conditional-request part of `fetchText1`.
- [ ] Pictures on mobile data (2026-10-24, branch): with Wi-Fi off and downloads set to Wi-Fi only, new stories without a picture in the feed stay without one (no full article pages fetched); on Wi-Fi they fill in as before.
- [ ] Undo for restore and reset (2026-10-24, branch): Settings > restore a backup, then tap Undo on "Backup restored": your previous feeds come back. Reset appearance, then Undo: theme and fonts return.
- [ ] Quiet feeds keep their own stories (2026-10-24, branch): a blog that posts monthly shows its real stories (Feed health: "Working (quiet lately)"), not news-search stand-ins.
- [ ] Podcast episode (Android): play an episode, lock the phone; the lock screen and notification shade show the episode title, feed and artwork, with play/pause and back 15 / forward 30 that work.
- [ ] Podcast episode: play for a minute, force-close the app, reopen the same episode; it offers the saved spot ("Resume at ...") and starts from there. At 95% the story turns to read.
- [ ] Podcast episode: start an episode while "Listen" (read aloud) is playing and the reverse; only one of them plays at a time.
- [ ] Translate story (Android Chrome and the app WebView): on a story in another language, ••• > Translate story translates in place (or offers Google Translate where the phone can't); "Show original" switches back; nothing is sent unless you choose Open.
- [ ] Share a link to CyPress (Android share sheet, from Chrome): the "Shared with CyPress" box asks "Follow this site" or "Save to read later" (plus Read it now / Cancel); keyboard focus lands in the box and returns after it closes.
- [ ] Save to read later, then offline: share or paste (Add a feed > Save a link to read later) an article link while online, wait a few seconds, turn on airplane mode, open Saved; the story shows its title and picture and opens with full text. A page that can't be read still saves with its title.
- [ ] Followed phrases alert (Android): add a phrase in Settings > Stories > Followed phrases, turn on Story alerts; when a new matching story arrives in the background one notification arrives, none during quiet hours, and the same story never alerts twice. In the open app a refresh shows one notice with the count.
- [ ] Launcher shortcuts (Android, D6): long-press the CyPress icon; three shortcuts show with green round icons: "Play the Daily" (opens the app and starts playing the Daily within a few seconds, also from a cold start), "Saved" (opens Saved stories) and "Search" (opens search with the keyboard). Each works both when the app was closed and when it was already open in the background. Drag one to the home screen and tap it.
- [ ] Share links open in the app (Android, D6). FIRST: copy the "Signing certificate SHA-256" from the "Build CyPress APK" job summary (or the release notes) into `docs/.well-known/assetlinks.json` (replace the REPLACE_WITH_... placeholder; keep the colons), push, and check https://cypressreader.com/.well-known/assetlinks.json shows it. Re-paste `docs/worker/share-worker.js` into Cloudflare (it adds the short-link lookup the app uses). Then install the new APK (Android checks the link at install), and in Android Settings > Apps > CyPress > Open by default, "cypressreader.com" shows as verified. Tap a short link (cypressreader.com/s/xxxxxxx) and a long one in a chat app: CyPress opens that story in its reader, not the browser. With the app already open, a second link opens the second story.
- [ ] Content Security Policy inside the APK (E2): after installing, the app starts normally (no blank page), feeds refresh, pictures and videos show (YouTube plays after the tap), the site view ("View the site in the app") still shows the site with its own styling, read aloud and the update check work, sharing works, and the Android back button still closes panels first (the Capacitor bridge is not blocked). If anything is blank, connect Chrome's chrome://inspect and look for "Refused to" messages in the console.
- [ ] Maskable icon (web app): in Chrome on Android, Install / Add to Home Screen from cypressreader.com/app/; the home-screen icon shows the whole tree crest inside the circle (nothing clipped). The Android APK icon is unchanged (its adaptive icon was already padded).
- [ ] Fold layout (2026-10-24, branch): inner screen upright shows a shorter first picture and a 2-column grid; held sideways, stories open beside the list (title hidden in the narrow list, tabs show where you are). Outer screen and phones unchanged.
- [ ] Teaser strips and topic codes (2026-10-24, branch): a story page with "FOR SUBSCRIBERS" headline links and pictures mid-article shows none of them; a MarketWatch story shows the feed summary, not "fcode|i/bks" lines.
- [ ] Fold sideways scrolls (2026-10-24, branch): open Fold held sideways, Reading style Automatic: a story opened beside the list scrolls; rotate upright and it turns pages again; choosing Pages keeps pages.
- [ ] Side by side in the APK (2026-10-24, branch; David: works in the browser, nothing happened in the app): open Fold, install the new APK, hold it sideways in the app: stories open beside the list, same as the browser. Rotate back upright and it returns to one column; rotate a few times in a row and it keeps up. If it still does nothing, open Settings > Developer and diagnostics > Copy support info and send the "Side by side:" line (it says the window size, whether it is allowed, and what the app thinks of the touch screen).

## Side by side diagnostics: "your setting" (2026-10-24)
- Copy support info "Side by side:" line now says `your setting automatic / switched on / switched off`. On the Fold (859x847) every condition passed but "allowed false": the stored setting was switched off. Check Settings > Look > Side-by-side reading is on.

## Side by side only when wider than tall (2026-10-24)
- Fold unfolded is ~859x847 either way. Side-by-side now needs width > height even when the setting is switched on. Check: held sideways = list + story; held upright = single column; rotate back and forth, open a story in each.

## Side-by-side reading is now a 3-way choice (2026-10-24)
- Settings > Look > Side-by-side reading: Only when held sideways (default) / Always on big screens / Off. Old on/off values carry over (on = Always, off = Off). Check each on the Fold, upright and sideways; "Side by side:" line names `your setting`.

## Sideways test uses the whole display (2026-10-24)
- 1.138: "Only when held sideways" was on upright too: window 859x847 is wider than tall in both holds (status bar). Now uses screen.width vs screen.height. Check upright = single column, sideways = split. If still wrong, send the Side by side line (shows `display WxH sideways true/false orientation`) from BOTH holds.

## David's phone report (2026-10-24, 1.139)
- Web feed search "happy": works. Page-turn overlap on the Fold: not seen again. Photo-less monogram/blank tiles: not seen yet (nothing to judge).

## Jumping pictures while scrolling All Stories (2026-10-24, screen recording)
- Seen: a row of four small cards collapses into one full-width card mid-scroll and the rest reflow below (looks like a full redraw, or late picture sizes). Not reproducible in the browser demo. Added a "Jumps:" line to Copy support info (shifts over 0.02 with the card class, plus the last redraw times and whether a finger was down). After a scroll that jumps, send the line.

## Startup lag on All Stories + "Slowest frames" line (2026-10-24, 1.139)
- Reopening on All Stories: 39 s of 72 s blocked (56 busy spells, longest 3.1 s), no feeds failing. Added a "Slowest frames:" line to Copy support info (Chrome long-animation-frame: duration, uptime second, the script position that held it up, "mostly drawing" if rendering). After a laggy start, copy support info and send it; map the `@position` to a symbol with `node scripts/export-context.js`.

## Jumps line now names who redrew (2026-10-24, after 1.141)
- 1.141 report: 5 redraws in 16 s, one "while touching" at 16 s, only 1 layout shift. `quietRender` already refuses to redraw when scrolled past 500 px, so another caller redraws. The Jumps line now shows `by <callers> top <scroll px>` per redraw. Send it after a jumpy scroll.

## Hold back redraws while scrolling deep (2026-10-24, after 1.142)
- 1.142 report: redraws "while touching" at 57,000-64,000 px down, one after a feed fetch (2.25 s freeze at readText). `render()` now skips itself when main scrolled within 600 ms, is past 500 px, S.sel unchanged and no story open; counted as "redraws held back while scrolling" in the Jumps line. Check: scroll All Stories far down while a refresh runs: cards should not jump; new stories show on the next visit to the top. If something looks stale after scrolling (a read mark, a setting), tell me.

## Saves and read marks no longer redraw the list (2026-10-24, after 1.143)
- 1.143 report: longest freeze 0.8 s (was 2.7 s); 8 redraws in 9 s at the top, unnamed caller = `setTimeout(render,280)` after a swipe, and the star tap also called `render()`. Now `cardMarks(a)` updates just that card (read look, star). Still redraws in the Saved list or when read stories are hidden. Check: swipe a card to save / mark read, tap a star, in All Stories, the Daily and Saved: the card changes, nothing else moves; unsaving in Saved removes the card; with "hide read" on, a read card goes away.

## Background refresh waits while a story is open (2026-10-24, after 1.144)
- 1.144 report: opening a story at 11 s (843 ms), then at 12 s `quietRender` rebuilt the whole list behind it (3.2 s, scrolled 83,159 px): "stories load slow, pages flip slow". quietRender's deep-scroll guard excluded an open reader. Now it re-checks every 2 s until the story is closed, then applies the usual rules. Check: open stories right after launch / during a refresh: they open and turn pages without stalls; after closing, the list is where you left it; new stories appear when you are back near the top.

## 1.146 — calmer first minute (implemented, unverified on device)
- Open the app on the Fold, scroll and open stories in the first minute: no 1 s freezes. Copy support info: "Busy spells" total should be well under 1.145's 20 s in 55 s; Slowest frames now say "mostly script" or "mostly drawing" correctly.
- Jumps line: each shift should end with "after …" naming what happened just before it.

## 1.147 — fast redraws far down a list (implemented, unverified on device)
- Scroll far down All Stories on the Fold, then tap All in the menu: should take well under 1 s (1.146: 5.2 s). The list should come back at the same spot.
- Tablet layout: the last row of a grid still has no empty columns (fixOrph now applies its widening in one go).

- **Reader loading lines (preview, 2026-10-24):** open a story from a slow site. Under "Loading the full article…" six shimmering lines now show until the text arrives, then vanish. Check that they don't upset the page count in the paged reader and that they stop with Reduce motion / Battery saver. Desktop browser only so far.

## Polish pass build (2026-10-25, preview; rollback branch backup/pre-polish-2026-10-25)
Implemented, checked in a desktop browser only. On a real phone check:
- **Widgets (A1-A5):** picker previews on Android 12+ (old PNG previews on 11-); Top Story is 3x2, resizes, photo cropped not stretched, scrim keeps the headline readable, chevrons flip stories and the "1 / 5" counter; no-photo card light + dark; corners follow the phone's radius; Headlines row counts at 2/3/4/5 cells tall, read rows dimmed, "Updating…" state; Ticker brass bar and "12 MIN" ages; dark mode turns the mark brass; serif fonts on Samsung and Pixel.
- **Themed icon (K4/M4):** Android 13+ with Themed icons on: tinted, centered, not clipped.
- **Exports (H):** grouped contents, story openers and pull quotes in the Kindle app and on an e-ink Kindle; drop cap falls back cleanly on an older Kindle; Letter paper on a US phone, A4 elsewhere; "Your notes" page.
- **Themes/covers (B, N, M):** vector mark crisp and brass in the drawer; theme rail swipe; Aurora's slow light line on a low-end phone; cold start without Orbitron/Cormorant in the startup font link.
- **Settings/menus (D, J, I, E3):** brass tab bar slide; 48 px hit areas by thumb (drawer, toast Undo, switches); whole-row tap on About rows; Add a site against real sites; Android back closes the "On this phone" sheet and the Add dialog.
- **Reader (F, G, J5):** page-turn tick vibration; Slide drag feel; hold on the page edge shows pages left; Android back closes the story sheet; drop cap + small caps in the Cypress font; "Follow <site>" from a full-coverage story.

- **Polish build, round 2 (K1-K7, E1/E2/E5):** edition seal on every edition ending (5 AM / 5 PM copy); ribbon drop and reduce motion; "I have 10 minutes" order with page turns; seasonal touches; Almanac "Share as image" via the Android share sheet; tidy-up card with real quiet/failing sites (failing = 4 failed loads in a row); Android back with these sheets open; light top bar with the system status bar; card shadows while scrolling on a low-end phone; The Daily redraw on the Fold (desktop 46 ms vs 27 ms before the build).

## Text and appearance sheet restyle (2026-10-25, unverified on device)
- Open a story, "..." > Text. Sheet should match the "..." sheet: brass grip, theme tiles wrap (no sideways scroll), segmented choices with brass-tinted selection. Check phone portrait, Fold, light and dark themes.

## Review-fix batch after Muse's 1.148 review (2026-10-25, unverified on device)
- One reading-time rule (`readMin` now = `minsOf`): the same story should show the same minutes in Daily, Brief, Sunday, lists and Saved; totals still change when full text replaces an excerpt.
- Loader line only moves forward (source 1, 2, 3...) while two routes run at once.
- Reader text: `_italic_`, `__bold__` and bold-with-link render as styling, not as literal characters (reader-service text).
- "Mark all as read" hidden on Saved, History, Stats. Saved footer says "All caught up" when every story is read.
- Settings search finds theme names (Cypress, Sepia, Midnight, Aurora...).

## Dynamic theme fixes (2026-10-25, unverified on device)
- Dynamic + "Match my phone": switch the phone between dark and light while the app is open (and after leaving it in the background). Page tint, tab bar and accent should change to day or night colors at once, not stay dark.
- Tapping Dynamic from another theme should respond immediately (no long freeze); light/dark switches still show the sunrise/sunset animation.

## Dynamic switch speed and stronger tint (2026-10-25, unverified on device)
- Settings > Light, dark or Dynamic: with Dynamic on, tap Light/Dark (and Match my phone): colors should change at once with no sunrise/sunset animation; the list redraws after Settings closes (diagnostics should no longer show a 1-2 s `set.onclick` frame).
- Dynamic page and tab tint is richer (dark and light): check text stays readable on Daily and All Stories.

## On-device Translate story (ML Kit) (2026-10-25, NOT built or run: native code unverified)
- New `native/extras/CyTranslatePlugin.java` (+ ML Kit `translate` and `language-id` gradle lines added/removed with the extras in `scripts/prepare_android.py`). Only compiled against stand-in stubs here; the first real compile is the APK workflow. If the extras fail to compile, look here first.
- On the phone: open a story in another language > "..." > Translate. Expect: no Google Translate dialog; text translates in place; "Show original" restores. First time per language downloads a pack (~30 MB): test once on Wi-Fi, once offline (expect the "Couldn't download the language pack" toast). Check APK size grew only a few MB.

## Translated headlines (2026-10-25, unverified on device; Android app only)
- Feed settings (open a feed's settings) > "Translate headlines": Follow my setting / Translate / Don't translate. Settings > Feeds and Stories > "Translate headlines": Only feeds I choose / Every feed in another language. Neither row shows in a browser.
- Turn it on for a German feed: on-screen headlines and short descriptions should switch to English a moment after they appear (a few at a time while scrolling), with a small "TRANSLATED" tag; tapping a story opens it with the original headline and the story already translated (no Google pop-up). Remembered after a restart (`folio-trc`).
- Each translated card gets a small globe badge with the language (e.g. DE) next to the site name; tapping it flips that card between translation and original without opening the story.
- Check scrolling stays smooth with a translated feed on screen, and that English stories in the same feed are left alone.

## 1.154 Widgets "Couldn't add widget" fix — implemented, unverified; needs a real phone
Cause (by reading, not by running): the widget layouts used a plain `<View>`, which Android refuses to build inside a widget, so all three previews and the widgets themselves failed. Now every one is an `<ImageView>`.
- [ ] Remove old CyPress widgets, open the widget list: Top Story, Headlines and Ticker show their previews (no "Couldn't add widget").
- [ ] Add each one: it fills in with stories, the arrows and taps work.

## Translate story: headline, "Why it matters" and picture captions — implemented, unverified (phone only)
- [ ] Open a foreign-language story, tap Translate: the big headline, the "Why it matters" box and the picture caption ("Foto: …") now translate along with the text; "Original" brings all of them back. Check a long translated headline still fits the page.

## 1.155 Widgets redesign — implemented, unverified; real phone only (could not be compiled here: if the build fails, read the compile error in native/extras/CyWidgets.java first)
- [ ] Top Story turns to the next story by itself about every 7 seconds; the two round arrows (top right) turn it at once; tapping the photo opens that story.
- [ ] Ticker (4x1): a picture tile on the left (brass bar when no picture), turns every 6 seconds; tap opens the story.
- [ ] Headlines at 4x2: two rows, small pictures; make it taller (4x3 or more): a big photo story on top plus rows with larger pictures.
- [ ] Light and dark phone, Z Fold folded and unfolded. Widget picker previews are still the old stills (not redrawn yet).

- [ ] Settings > Feeds and Stories > Translate headlines, and a site's own settings: the small print says it uses Google's translator built into the app and may be wrong.

## "New stories" pill: calmer — implemented, unverified
- [ ] Leave the app open on All Stories during an automatic refresh: no pill while sites are still loading; one pill with the full count when it is done.
- [ ] Tap the pill: no new pill for 30 minutes, however many stories arrive. After 30 minutes the next screen redraw shows one again.
- [ ] Pull to refresh: no pill afterwards (the new stories are simply in the list); the 30-minute clock restarts.

## 1.156 Widgets: StackView Card Deck & Editorial Fallbacks — implemented, unverified (real phone)
- [ ] **Top Story Card Stack (StackView)**: Swipe up/down on the cards to flick through stories. Check that tapping any card deep-links directly into the reader for that article.
- [ ] **Editorial Typography Fallbacks**: For stories without images in Top Story, Headlines, and Ticker, verify the celestial brass sun ornament (`cy_w_sun.xml`) renders crisp and centered alongside the serif display headline and kicker.
- [ ] **Full-Bleed Imagery & Scrim**: For stories with photos, verify the dark gradient scrim (`#0c2619`) keeps the white kicker and headline readable.
- [ ] **Memory & Performance**: Verify widgets never crash or drop out due to `TransactionTooLargeException` (downsampled to 480px max bound in `RGB_565`).
- [ ] **Headlines Broadsheet**: On Android 12+ (API 31+), verify Headlines scrolls smoothly via `ListView` and tapping any row opens that specific story.

## 1.157 Widgets Overhaul (4x3 Magazine Spread, AdapterViewFlipper, Zero Borders) — implemented, unverified (real phone)
- [ ] **4x3 Magazine Spread (`cy_widget_list`)**: Drop onto home screen. Verify top 60% is full-bleed hero with scrim and 2–3 line serif title. Verify bottom 40% cream card renders two secondary story briefs side-by-side with high-contrast timestamps.
- [ ] **Top Story Deck (`cy_widget_top`)**: Verify cards fill 100% edge-to-edge with flat transitions (AdapterViewFlipper). Tap arrows top-right to flip immediately. Tap card to deep-link directly into article reader.
- [ ] **No Double Borders**: Verify widgets have zero nested inner card frames; content touches the launcher's widget corner radius directly.
- [ ] **Typographic Fallbacks**: For articles lacking photos, verify the rich dark-forest card (`#0c2619`) with antique brass sun ornament and cream serif type renders centered and clean.
- [ ] **Compact Ticker (`cy_widget_ticker`)**: Verify 4x1 tile has high-contrast brass kickers (`#8c6b2d`) on cream and flips smoothly between headlines.

## 1.158 Top Story Widget Inflation Fix (AdapterViewFlipper & CyWidgetService) — implemented, unverified (real phone)
- [ ] **Top Story Launcher Placement (`cy_widget_top`)**: Drag "CyPress Top Story" onto the home screen from the widget picker. Confirm it places immediately without "Couldn't add widget" error.
- [ ] **Item Streaming via RemoteViewsService**: Confirm cards cycle smoothly in `AdapterViewFlipper` without IPC `TransactionTooLargeException` crashes.
- [ ] **Empty & Error Graceful Fallback**: With no cached headlines or flight mode, confirm widget displays clean fallback "Open CyPress to load your stories" with brass sun ornament instead of failing.
- [ ] **Deep-Linking**: Tap card in `AdapterViewFlipper` to confirm fill-in intent properly navigates into the story in CyPress Reader.
- [ ] **Logcat Diagnostics**: Filter logcat by `CyWidget` tag; verify zero unhandled exceptions or inflation failures.

## 1.159 Top Story widget simplified (plain ViewFlipper) — implemented, unverified (real phone)
- [x] **Placement** (verified by David, flips on its own): Drag "CyPress Top Story" onto the home screen. Confirm no "Couldn't add widget" error (1.158 still failed).
- [ ] **Flipping**: Pages cycle; only page 1 has a photo (Binder size limit). Tap opens the story in CyPress Reader.
- [ ] **If it STILL fails**: set `android:previewLayout` aside; if still failing, ship Top Story as the empty-state layout only.

## 1.160 Richer haptics (native VibrationEffect.Composition) — implemented, unverified (real phone, API 30+)
- [ ] **Save pluck**: save a story; feel a soft two-step tick. Unsave: no buzz. Settings > Haptics off: silence.
- [ ] **Edition finished**: reach the end of an edition; feel a deeper double thump.
- [ ] **Pull-to-refresh tick** and swipe-hit tick still fire (lighter than before).
- [ ] **Fallback**: on an older/cheap-motor phone the old single buzz still plays; no error in logcat.
- [ ] **1.160 Long-read drop cap**: open a long story (feature length) in Classic and a dark theme; the big first letter is an accent color, readable, and the page count/turn is unchanged. Briefs and regular stories unchanged.
- [ ] **1.160 Predictive back (Android 14+)**: open a story, start a slow back swipe from the edge: the story shrinks/rounds under your finger; release early and it springs back; complete the swipe and it closes. Check a dialog (Settings) and the Daily root still behave. Page turns in the reader must be unaffected. Android 13 and older: normal back, no animation.
- [ ] **1.160 Back issues**: use the Daily on two different editions/days; at the end of The Daily a "Back issues" list shows earlier editions (collapsible); tapping a headline opens that story. Storage stays small (titles/links only). Keyboard: summary toggles with Enter/Space.

## Green top bar blank-page fix (after 1.160)
- [ ] Settings → Green top bar ON: page keeps stories and top bar (was blank: html class `gtop` clashed with the photo viewer's `.gtop` style; now `gbar`). Toggle off and on again; force close and reopen.

## Theme switch lag + Coast/Newsprint (preview, unversioned)
- Settings > Theme: tapping a theme (and light/dark) should feel instant; the list redraws after Settings closes. Before: 1.6-2 s freezes on the Fold.
- Coast light looks bluer; Dim, Midnight, Light & Dark, Pure Black are gone and anyone who had one now sees Cypress.

## After 1.162 fixes (preview, unverified on phone)
- Page turns: the learned strip count (`cy_curl`) used to reset on every version bump, so the first turns after an update ran 16 strips; now kept across updates. Fold: after updating, page flips should feel as smooth as before; check the "Page turns" line in diagnostics.
- Newsprint: Daily cover quote and intro lines were bold because only Playfair 700/900 was loaded; 400 and italic 400 now added. Check the cover quote reads light and italic.

## Return-to-feed scroll snap (branch claude/theme-six-handoff-96ztep, unverified)
- All Stories, tiles, scroll far, open a story, go back, start scrolling: your place should stay put (no jump). Check on the Fold too.

## Late-story redraw jumps (branch claude/theme-six-handoff-96ztep, unverified)
- Scroll down a feed while it is refreshing; new stories arriving should not move the card you are looking at.

## Tap to go to top (branch claude/theme-six-handoff-96ztep, unverified)
- Scroll down in All Stories, tap the title bar (not a button): list glides to the top. Open the side menu and tap All Stories again: also top.

## Lock-screen / shade player: time + jump buttons (branch claude/theme-six-handoff-96ztep, unverified, needs APK)
- Read a story or play the Daily aloud, pull down the shade: elapsed/total bar shows; buttons for Back 15 s and Forward 30 s appear (Android 13+ shows them beside prev/next) and move the reading. Bar stays in step after pause/resume and speed changes.

## Notification time left (post-1.165, branch only)
- Read something aloud with the screen locked / shade down: the notification header should show a live countdown (time left) while playing, and "N min left" while paused. Updates when you skip, seek, pause or change speed. Java not compiled here: check the APK build.

## Read aloud skips extras (post-1.165, branch only)
- Open a story that has "The story so far" timeline, "Why it matters" and the related deck: read aloud should speak only the headline and article text, never those blocks.

## Player pause + skip buttons (post-1.167, branch only)
- Read one story aloud: notification/lock-screen player shows NO skip back/forward when nothing is queued; Pause then Play work from the shade and lock screen; time still shows.
- Read a Daily/Digest queue: skip buttons appear (next from the first story, previous from the second on).

## Post-1.168 (branch only): notification Back 15 / Forward 30 buttons
Implemented, unverified: Back 15 and Forward 30 are now real notification buttons (were session-only custom actions, vanished once skip buttons were hidden). Order: [Prev] Back15 Play/Pause Fwd30 [Next] Stop. Check they show with and without a queue, and that each seeks.

## Deep-check fixes (branch only)
Implemented, unverified: Back issues around midnight (no duplicate evening issue), no list redraw while a story is open, offline start smoother, 1.169 widget/notification crash guards. Check: read at 11 PM then open Back issues after midnight.

## Post-1.169 fixes (unbumped, branch claude/theme-six-handoff-96ztep)
- Widgets: tap "Tap to refresh" with no network or no feeds: "Updating…" must clear on its own. A broken widget must not blank the others.
- Restart the phone / update the app: widgets come back (boot receiver now runs async).
- Translate privacy line: check the merged APK manifest / a network capture for ML Kit usage pings (disclosed on privacy.html now).
- Back issues storage is slimmer (160-char text cap): old stories still open from Back issues.
- Reading position is dropped least-recently-read first; streak counts across a daylight-saving change.
- Tiles grid: no layout hitch on redraw (`fixOrph` now skipped when the grid is unchanged); last odd card still widens to fill the row.

## 1.171 scroll-jump gate + place keeper
- All Stories/Daily tiles: scroll far down, stop on a headline for 10+ s while feeds refresh: the page must not move. Then scroll to top: new stories appear.
- Change a setting (card size, theme) while scrolled down: it still applies right away.
- If a jump still happens, send the "Jumps:" line from Copy support info right after.

## Post-1.171 (branch, unbumped)
- Scroll far down the Daily/All Stories, tap the already-highlighted docked tab: no redraw, no jump. Tap a different docked tab: switches and starts at the top. Unverified on phone.
- Light mode in Coast, Newsprint and Sepia Rosewood: the Daily cover is the dark plate with light, readable text (headline, wordmark, edition line). Cypress light: "From the margin · …" labels readable (dark brass).
- After any scroll jump, Copy support info: the Jumps line now ends with "moved by code …" naming what moved the page.
- Long hard fling (coasting several seconds) on a feed: you stay where the fling stops (place keeper no longer pulls you back).
- Headlines tab: "HEADLINES" masthead in the theme's serif (capitals); "In this issue" shows count and minutes only when there is a single section. Black & White: Daily cover white in light, pure black (no green) in dark.
- 1.172: app opens with correct fonts in airplane mode (fresh install); scrolling and tab switching feel faster on the Fold; pull-to-refresh still hides the title while the tree shows; Columns view headline sizes unchanged; Daily cover number sits inside the frame; plate-theme covers use theme accent for quote bar/underline.
- Post-1.172 (branch): side bar in every theme, light and dark: logo stands out (Aurora light = deep green, not mint; Coast/Newsprint/Rosewood dark = badge with accent ring); active row clearly tinted with 4 px bar.
- Post-1.172 (branch): side-bar logo is the same size in every theme (badge themes: tree fills the badge); "CyPress" not clipped. App icon: brass-gold tree on Cypress green (launcher square/round, themed icon, Android 12 splash green), web install icon too.

- [ ] Aurora then any other theme (Settings > themes): page background must change right away, no restart needed (repaint nudge + html color follows --bg).

- [ ] 1.174 jump check: if the feed jumps, Copy support info right after; the "unexplained" entry now says how far apart scroll events were and whether the page height changed (long gap = a fling during a freeze; height change = layout shift above you).

- [ ] 1.174 look batch (phone): brass marker on the active bottom tab; round letter chip for the source on cards and rows (no more site icons on cards); a site's feed: photo cards show the headline under the photo with a progress ring; "In brief" as a timeline (3+ stories) or one quiet line (1-2); top-bar title appears as the big masthead scrolls away; thin brass line under the top bar grows as you read; loading blocks tinted brass; "New since ..." header after 1 h away is a brass hairline marker.

- [ ] 1.174 part 2 (phone): All Stories heading + section headers look the same everywhere; source names readable on photos; faint big letter on cards without a photo; side menu "Your sites"; Settings page chips, full descriptions, switches; two-line drop cap and highlights at story end; tip toast disappears when you scroll.

## Post-1.174 fixes from David's 2026-10-27 recording (implemented, unverified on phone)
- Excerpts keep spaces between paragraphs ("El-Sayed. Sign up", not "El-SayedSign up"); only newly fetched stories show it.
- A lead card whose photo fails to load no longer shows "Photo: …" over its label; Guardian credits read "Photo: Kent Nishimura/…" (not "Photo: graph:").
- Plain (no-photo) cream cards keep a readable source label (cream label only on photo cards).
- All Stories: the top bar title stays hidden while the big "All Stories" heading is on screen and fades in once it scrolls away. The site-feed reading hairline (`fpBar`, was shadowed by the reader's `fpSync`) now works too.
- Side menu "Your sites" list removed (make a folder instead).
- Cypress theme: the active bottom tab (The Daily/All/Saved/Search) is brass (label, marker and a soft brass pill behind the icon), not deeper green.
- Shrinking title: on All Stories and a site's feed, the big heading shrinks and fades as it scrolls under the top bar, and the bar's title rises in as it disappears (scroll-linked CSS, off with reduced motion; older WebViews just swap the titles).
- 1.175 batch (motion only at Motion "full", off in battery saver/reduced motion): cards rise in when you switch views; lead photo slow zoom + gentle parallax; no-photo lead card has a slowly drifting brass glow; reader drop cap fills with ink; Cypress top bar is frosted glass; bottom-tab highlight slides between tabs; All Stories section labels stick under the top bar; quote cards on every no-photo card with a quote; monthly backup reminder toast (first one 30 days after this update).
- Drop cap is a real two-line letter again in page and scroll mode (1.174's `initial-letter` was ignored on the span and left a tiny letter).
- Developing row (under the All Stories heading) restyled to match: brass label and counts, hairline chips in the headline font, soft red ping.
- Hands-free reading: story ... menu → "Hands-free reading". Scroll mode scrolls at your reading speed; page mode turns a page every (words on page ÷ reading speed). Any tap, key or swipe in the story stops it (toast says on/off).
- Developing dot is round and its ping is no longer cut off. Headlines ticker restyled like the showroom (green line, brass "Latest" label, sans type, brass times). Folder/site story columns: brass time, short accent rule, lighter 3-line summary.

- [ ] (2026-10-27, unbumped 1.175) Hands-free speed pill: start Hands-free reading from the ... menu; − / + changes speed (0.5× to 3×, remembered) without stopping; × stops; tapping the story still stops. Check both scrolling and page-turn reading, and that the pill clears the bottom gesture bar.
- [ ] (2026-10-27) Hands-free speeds are separate for scrolling and page turns; 1× in both should match your own reading pace (long stories no longer flip too fast); scrolling should glide smoothly.
- [ ] (2026-10-27) Feed page: as the big title shrinks on scroll, the top bar title grows in at the same pace (they swap places).
- [ ] (2026-10-27) Save a story, go offline, open it from Saved: text and photos come from the device (including stories that opened in Site view).
- [ ] (2026-10-27) Story bar: tapping the site name opens that site's page. Hands-free hint shows only the first 3 times and sits above the speed pill.
- [ ] (2026-10-27) Feed lead with no photo: plain band gone on single sites; folders show the source site's name on its pattern.
- [ ] (2026-10-27) All Stories new arrivals: no floating pill. Top bar shows a small second line "N new stories" (tap loads), and a quiet note "N new stories since you opened this · Show" sits at the top of the list. Check it fits beside the top bar icons on the phone.
- [ ] 2026-10-27 (unbumped, branch -4xsmdy): "N new stories" line under the top bar title fits on a narrow phone (shows "N new" under 380px wide, never runs under the icons). Daily cover big issue number counts up from 0 on first open, not on every refresh; no animation with reduced motion.
- [ ] 2026-10-27 (unbumped, -4xsmdy): All Stories: while scrolling, only the slim section label line pins under the top bar, same as in folders (no big duplicate). On a phone with a small display size, story rows after "New since" are full-width lines, not squeezed side-by-side pairs.

## 1.176 picks (2026-10-28, implemented, unverified on phone)
- Read aloud: with "Read photo captions" Off (default), the voice skips the text under pictures; On reads them.
- Daily: "Surprise me" button beside Catch me up opens a random unread story (last 5 days).
- Settings > Bigger buttons: round buttons, bottom tabs, switches and hands-free controls grow; nothing overlaps on the phone or Fold.
- Manage feeds: header counts "N you never open"; such a site's row adds "You haven't opened any of its latest stories".
- Feed settings: "Reading voice" and "Reading speed" for one site; read one of its stories aloud and hear the change; other sites keep the main setting.
- Saved: a story read and saved over 30 days ago moves to the "Archive" chip; All count drops; a fully archived list shows "All caught up".
- Daily cover headline rises in word by word the first time each day (not with Reduce motion or battery saver); no clipped letters (g, y, p).
- Appearance > Tinted photos: photos in feed, cover and story turn two-tone in the theme colors; switching theme recolors them.
- Review fixes: a site with its own reading speed keeps the word highlight in step; side menu Saved count leaves out archived stories; tinted photos in Dynamic/Light/Sepia Rosewood use the ink and page colors (not one flat color); headline rise carries on smoothly if stories finish loading mid-animation.

## After 1.176 (recording 2026-10-28, preview, unverified on phone)
- Fling to the end of a folder (Science): the top bar stays put, no gap above the "Earlier" label, no stretch bounce. Pull-to-refresh at the top still works.
- Fast fling through All Stories: no blank white or flat-color cards, no jump as cards fill in; scrolling stays smooth on the Fold.

## Picks after 1.177 (preview, unverified on phone)
- All Stories: a card from the last 6 hours whose headline names a Developing topic shows a small red dot before its headline (pulses only with micro motion on).
- Open the app after 3+ days away: about 10 s later a "Welcome back" note offers Catch me up; tapping it opens the catch-up.

## Car mode (unbumped, after 1.178)
- [ ] Start a listen, open the player, tap the car button: player fills the screen, only headline, time and big Previous / Play / Next show.
- [ ] Screen stays on while Car mode is up; after closing the player it can sleep again (unless a story is open).
- [ ] Car mode is remembered next time the player opens; tapping the car button again goes back to the normal player.

## Feed scroll stutter (unbumped, after 1.178)
- [ ] All Stories / a folder in Cards view: fling, pause a second, fling again: no hitch on the second fling (it used to freeze 140-180 ms writing the whole library).
- [ ] Scroll partway down a folder, swipe the app away to the background, reopen: you're back at the same story.
- [ ] Fast flings down a long folder in Cards view: cards further down arrive drawn with photos (no white boxes, page doesn't lurch as it grows).
- [ ] Tapping folders in the side bar feels quicker (was ~320 ms on the Fold).

## 1.180 picks
- [ ] Open Fold held upright, Side-by-side = "When held sideways or on a square screen": stories open beside the list.
- [ ] Finish a story with related reads: heading reads "More on <names>" when they share names, else "Related reads".
- [ ] A story other sites also covered: the "other sources cover this" box shows up to two of their headlines.
- [ ] The Daily cover: soft seasonal color at the top, "· Fall" in the edition line (Seasonal touches on).
- [ ] Saturday/Sunday: The Daily's long-read section is called "Weekend Reads" with up to 9 stories.

## Side by side "Sideways" setting (1.181)
- [ ] Open Fold, setting Sideways: held upright = one column (no side by side); turned sideways = list + story side by side. Setting Always: side by side both ways.

## Feed scroll glide + stutter (1.182)
- [ ] Fold, All stories, tiles, 300+ cards: flick down hard and lift: the feed keeps gliding and slows down (no dead stop). Run Settings > scroll check: fixOrph should be gone from "scripts that ran longest"; long tasks well under 65.
- [ ] Swipe a card left/right still saves / marks read, and a slightly diagonal swipe doesn't scroll the page.
- [ ] Car mode: switch to another app and back: screen still stays on.
- [ ] Developing red dot appears on matching cards far down the feed.

## Scroll jitter round 2 (1.183)
- [ ] Fold, a feed with 300+ cards: scroll steadily for 20+ seconds on Wi-Fi while charging (read-ahead on): no hitches mid-scroll. Scroll check: no `extract`/`parse` jobs while recording, no "pressSync" in scripts.

## Scroll jitter round 3 (unreleased, after 1.183) — implemented, unverified on phone
- David's 1.183 scroll check on the Fold: `fixOrph` 2.1 s + picture-drift observer 1.4 s of 4.5 s script. `fixOrph` now skips sections whose cards haven't changed (it re-measured every section's last row each pass: 627 → 27 ms headless, 400 stories); drift observer measures in the next frame instead of inside its callback.
- Check on the Fold (859x847, All Stories, tiles, Medium): long flings feel smooth; run a scroll check and compare against 1.183 (17% frames over 20 ms, worst 492 ms). On a tablet-width grid, the last row of each section still fills all columns; big-card pictures still drift.

## Scroll round 4 (1.185) — implemented, unverified
- With a feed set to Translate: scroll a long feed fast on the Fold; translated headlines still appear as cards come into view, no hitches at scroll pauses.
- Pictures in cards are already there when they scroll in; big opener pictures still show without a blank flash.

## Scroll round 5 (1.186) — implemented, unverified
- Fold, tiles, Medium cards, pictures on: scroll a long feed fast; photos scroll in without hitches (scroll check: compare 1.185, 1% slow frames, worst 183 ms).
- Card photos don't flicker or flash when a card is tapped, zooms, or fades in.

## Scroll round 6 (1.187) — implemented, unverified
- In the Android app with all your feeds, scroll a long feed with short pauses for a minute; no hitches when you start scrolling again after a pause (scroll check: compare 1.186, 4% slow frames, worst 167 ms).
- Stories still get saved for offline reading (the "ready" mark appears) after you stop scrolling; a pull-to-refresh still finishes promptly.

## Scroll round 7 (1.189, 2026-10-28) — implemented, unverified
- Fling up and down a feed with photos many times: no catch when photos come back into view (card photos no longer decode "sync").
- Scroll for 30+ s while feeds refresh: the list never redraws mid-scroll; new stories appear after you stop for ~3 s.
- Short pauses (1-2 s) between flings: next fling starts smoothly (background saves/reading wait for a 3 s rest).

## Scroll round 8 (1.190, 2026-10-28) — implemented, unverified
- Fast fling down All (tiles, medium) on the open Fold: fewer stalls as photos come in; only the big lead/hero/tall cards' photos drift, all others hold still.
- Scroll check report now has a "photos loaded" line (publisher photo sizes vs the size shown); send it so we know if big photos are the remaining cost.

## Scroll round 9 (1.191, 2026-10-28) — implemented, unverified
- Feed with a huge publisher photo (the 8087px one in f:g17907000001694): the photo appears a moment after its card, then scrolling past it repeatedly never stalls. Scroll check "photos loaded" largest should read 1600px or less.
- Photos still look sharp on the open Fold (shrunk copies are 1600px wide).

## Photo shrink round 2 (after 1.191, unverified)
- Every feed photo wider than 1600px is now shrunk (was only >6 MP). Fold scroll check: "photos loaded" largest should read ≤1600px; slow frames (1.191: 1%, worst 92 ms) should drop. Watch for a brief blank on big photos as they load.

## Scroll round 11 (after 1.192, unverified)
- Photo shrinking (resize + re-encode) now runs in a background worker; the pre-loading pass for upcoming pictures waits for a scroll pause. All Stories fling check: 1.192 had 19% slow frames, shrink 1341 ms of main-thread script, aheadImgs 392 ms.

## Lighter feed photos + decode ahead (branch -9l5kv7, preview, unverified)
- [ ] All Stories: fast first fling on the Fold has fewer hiccups than 1.194; photos still look sharp (not blurry) in tiles, lead cards and list rows; opening a story still shows the full photo.
- 1.195 result: lighter photos looked less detailed on the Fold -> reverted on branch (1600 cap again); jump-catcher fix confirmed (onscroll 0 ms).

## 1.197 picks (implemented, unverified on a phone)
- Long-press a card: the menu shows the story's first 3 lines above the actions, and still fits on screen (short phones, landscape).
- Settings > Appearance > Quick setup: Simple / Magazine / Power each change the front page; Undo restores; the matching one stays highlighted.
- Fold side by side: the top bar shows the page title once you scroll (no logo there now); the topic chips fade at the right edge; the empty right side is the page color, not white.
- Evening (after 7 pm): top and bottom bars look close to the page color, no gray slab.
- A site's settings: the report card line reads sensibly for a busy site and a quiet one.
- Restore a backup: the confirm shows the counts and date.
- List rows (The Daily, Next up): green offline mark at the bottom right doesn't cover "Also from".

## All Stories lazy cards (branch after 1.198, unverified on phone)
- [x] Fold 1.199 (David): scrolling feels better; small stutter only on the FIRST pass through All Stories, gone after
- [x] Open a story deep in All Stories, go back: same place in the list
- [x] Blank patches only at the fastest possible fling (accepted)

## Photo unpacking ahead (branch after 1.199, unverified on phone)
- [ ] Fold: fresh open, All Stories, one normal-speed pass down: first-pass stutter less than 1.199? Scroll check: fewer slow frames with script 0 / big "before drawing"
- [ ] Memory: js heap and app stays smooth after a long scroll (decoded photos cost memory)
- [x] 1.200 decode-ahead VERIFIED 2026-10-29 (18% vs 31%, heap flat): fresh open -> All Stories first pass, scroll check vs 1.199 (31% frames >20 ms); watch memory. Keep if better, remove `_dc` decode in cvAhead if worse.

## Deep pass (2026-10-29, branch claude/theme-six-handoff-dc0p8i) — implemented, unverified on a phone
- [ ] Widgets still appear in the widget picker; refresh / next / previous taps still work after the update (P1 secret token; old widgets redraw on their next update)
- [ ] Erase everything: two questions; after erase, widgets are empty, no alerts fire, app starts fresh (B13)
- [ ] Background refresh with 61+ sites: later sites show up in widget / pack over a few hours (B12)
- [ ] Battery Saver on: no background story downloads, effects calm down (P7); phone hotspot counts as metered with "Only on Wi-Fi"
- [ ] Open a .opml file from Files with "Open with CyPress": import preview appears (D3)
- [ ] App updates still download from GitHub (P5 HTTPS-only rule for our own addresses)
- [ ] Reader: Tight/Normal/Roomy and Large print visibly change line spacing on the folded phone (B1); text slider to 34 px; Letter spacing row; Find in story in the ... menu; tap a highlight to edit; "Listen from here" in the selection bar; Resume offer on a half-read story in Pages mode
- [ ] All Stories: Sections button and tapping the pinned name; fold a section; Offline tab; back-to-top arrow; tap current bottom tab glides up
- [ ] Look: site names readable on Cards-view picture cards (B2); solid docked tab bar (B3); shorter top story unfolded (V2); folded Daily cover (V4); Headlines top (V6)
- [ ] V7 uneven card pairs: send a screenshot if you still see a hole under a short card

## Focus highlight on first tap (2026-10-29, branch claude/theme-six-handoff-dc0p8i) — implemented, unverified on a phone
- [ ] Open a story, tap the eye right away: one paragraph on screen is highlighted (also after the full story finishes loading), without scrolling or hands-free reading
- [ ] One "Focus" button in the reader bar (the eye "Hide" button is gone): tap it, only the Focus button stays in the top corner; tap it again (or the middle of the page) to bring the controls back; open another story: focus is off
- [ ] Focus highlight is calmer: a small scroll keeps the same paragraph lit; it moves on only once you're clearly past it (short paragraphs too)
- [ ] In focus mode a "Hands-free" play button sits next to Focus: tap starts hands-free reading (highlight follows), tap again stops; a tap on the story still stops it
- [ ] The Hands-free button shows play when stopped and pause while running
- [ ] Hands-free and Focus corner buttons look equally solid; 1x hands-free speed feels the same on a photo-heavy story and a plain one; focus highlight starts near the middle of the screen (a bit above), not near the top

## Round 3 (2026-10-29, unreleased, branch claude/theme-six-handoff-dc0p8i) — implemented, unverified on phone
- [ ] Daily tabs (Today/Edition/Brief/Week): tap feels quicker; slide-in still goes the right way; docked tab bar sits right under the header after scrolling down
- [ ] All Stories > Sections near the top of the page: every section is listed; picking a far one loads it and lands on its heading (no overshoot); scrolling during the jump is not pulled back
- [ ] Tablet/Fold, story open: the side "Feeds" tab opens the feeds panel; feeds in it can be tapped; tapping outside closes it and the story stays
- [ ] Listen to a story: a "− 1.0× + ×" pill shows at the bottom in the theme's colors; − / + change the voice speed within a moment; × stops reading; hands-free still shows its own speed pill
- [ ] Android: Listen to a long story, switch to another app for 10+ minutes: reading carries on to the end of the story (was cutting off after a few minutes). Also note whether it moves on to the next story when "Play next story" is on
- [ ] Play Daily: says "Welcome to Cypress Reader…", then reads; while it plays, tabs, side bar and buttons all respond; note how long it takes to start

## Round 4 (2026-10-29, branch claude/theme-six-handoff-dc0p8i, unreleased) — implemented, unverified on phone
- [ ] Play the Daily, minimize the app (screen off too) for 10+ minutes: it moves on to story 2, 3, … without reopening the app. Cause fixed: between stories the app stopped its media notification (`ttsStop` wrapper → `mediaStop`), Android then froze the minimized app and refused to restart the notification from the background. Now it stays "playing" through the handoff (`DIG.on&&R.digOpen`).
- [ ] Same for Up Next (story ends, the next one starts while minimized).
- [ ] The notification's Stop button still stops the Daily and removes the notification; the end of the Daily / Up Next removes it.
- [ ] (round 4b) David 2026-10-29 on 1.205: after story 1 the notification timer kept running with no sound; opening the app restarted the next story from its start = the page was frozen (native speech kept going, the page that hands over to the next story did not run). Cause: a minimized web view's page is marked hidden and frozen when it isn't audible (our keep-alive track is pure silence). Fix: `MainActivity.onStop` re-tells the web view it is visible while `CyMediaService.isPlaying()` (re-checked every 15 s; told GONE again once playback stops). Check: Daily runs through 3+ stories minimized and with the screen off; after it ends, battery use while minimized looks normal.
- [ ] (round 4c) Halcyon, a single site's page, Cards view: story photos' rounded corners sit inside rounded card corners (no square white corners). Fix: `#grid .card.cu` radius 0 → 15px.

## 1.206 picks (implemented, unverified on phone)
- In brief (a site's page): only stories of 3 min or less; tinted panel; photo strip on top (2+ photos); round photo or site initial on each line; site name in its color. Tap a strip square or a line: opens the story.
- Photos load as a soft blur in their main color, then sharpen (no flicker on scroll-back).
- Tall portrait photos crop toward the top; tiny/blurry photos show two-tone in the card's color.
- Dark themes: feed photos slightly dimmed (setting "dim photos" on). Faint edge on photos over white.
- Black & White: cards, photos and In brief all square.
- Reader: caption/credit line under the top photo when the site sends one; hidden when the same photo repeats in the story.
- P12: a story whose feed lists 2+ photos shows "+N photos" on its card; in the reader, "See all N photos" under the top photo opens the photo viewer; swipe through, Back/Escape closes and returns focus.
- In brief photo strip: a story whose photo fails to load leaves no blank square (its line shows the site initial instead).
- Photo crops: with no face found (Android has no face finder), wide card crops never aim below the upper third; heads should no longer be cut off (re-measured once after update).

## Big photos in pages mode (branch, unreleased)
- [ ] Fold open, pages mode: a wide photo runs across BOTH pages at the top; headline + boxes under it on the left, story text starts under it on the right; page 2 has no gap. Tall photos stay whole on the left page.
- [ ] Fold cover / phone, pages mode: top photo is the same size as in scroll mode (no longer the short strip).
- [ ] Settings > story layout still lets you pick the other photo layouts.
- [ ] Page turns (phone and Fold open): the lifting page never gets cut off at the top/bottom of the screen or along a straight line; still curls like a page.
- [ ] Page turn on the Fold (Brave): the photo curls WITH the page (no flat photo floating over the curl), no parts of the page vanishing mid-turn.
- [ ] Two-page view, short story (1 min): story text starts on page 1, right side, under the photo (not on page 2).

## Smooth page turn pass (branch, unreleased)
- [ ] Fold open + closed, app and Brave: tap-turn starts moving instantly (no pause), runs smooth to the end; swipe-drag turn follows the finger smoothly.
- [ ] Turn quickly several pages in a row: still smooth (the next turn is prepared ~1 s after each page lands).
- [ ] Reading a page: nothing faint/ghosted visible over the text (the prepared turn sits invisibly on top); links and text selection still work.
- [ ] Page-edge stack on the right hides during a turn and comes back after.

## Page-turn prep in small steps (branch claude/theme-six-handoff-dakini, unreleased)
- [ ] Open a long story in pages mode, turn several pages quickly in a row: no stall after a turn lands; the next tap starts moving at once.
- [ ] Scroll/tap the toolbar right after a turn: nothing feels stuck.
- [ ] (same branch) Open several stories in pages mode on the phone and the Fold: opens feel quicker; the first page, the photo and the "Why it matters" box look the same as before; turning pages still looks the same mid-story and near the end.
- [ ] With Hands-free on in a story, a toast still sits above the Hands-free bar; on a narrow phone the bottom tabs hide while a story is open.
- [ ] TalkBack in a story in pages mode: the page is read once (the hidden copies of the next page turn are skipped), and swiping through links never lands on invisible ones.

## Story open restyle (branch claude/theme-six-handoff-h8bzos, 2026-10-30, unreleased)
- [ ] Open stories from the Daily and All Stories on the phone and the Fold: opens feel a touch quicker; on the Fold the sidebar still slides away while reading and the "Feeds" tab still brings it back; closing returns to the same spot.
- [ ] Open a story from the Daily's "listen" / background read-aloud (the hidden reader): the sidebar and feed stay as they were.
- [ ] (same branch, after 1.213) Switch between the Daily, All Stories and a site's feed: the cards still rise in gently on each switch; the top bar title and masthead look the same; switching feels a touch quicker.

## List view redesign + blur fix (branch claude/theme-six-handoff-h8bzos, preview 421dd63, unreleased)
- [x] (VERIFIED phone video 1.216) List view (All Stories, a site's feed): photos are sharp, not blurred.
- [ ] Rows: time on a thin line at the left with the star under it; headline first; square photo on the right; a faint tint of the photo's color behind the row (Halcyon and Halcyon Dark).
- [x] (VERIFIED phone video 1.216) Every fifth story is a big-photo feature with a small time label on the photo; Compact size keeps plain rows.
- [ ] Tap the star in a row still saves; tapping the row opens the story; TalkBack reads each row once (time label is hidden from it).

## Column view picks C2+C4+C6 (2026-10-30, shipped 1.215; layout VERIFIED in phone video 1.216; Halcyon Dark not seen)
- All Stories > Columns: each time group's columns open with a short photo + 2-line summary (one per column); other stories with a photo show a small square on the right; group names sit in a filled band with the count and Mark read. Check Halcyon light/dark, phone portrait + Fold open, Large print (1 column: the second photo just follows in order).

## In brief photo row stretches (2026-10-30, branch -2djkfy, unverified on phone)
- [x] (VERIFIED on phone 2026-10-30, 1.216) Daily "In brief · The short ones": with 3 or 2 photos the row is filled edge to edge (same height as with 4); if photos fail to load the rest widen; if all fail the row disappears, leaving no empty band.

## List tint, no star, a photo atop every column, cover re-fit (2026-10-30, branch -2djkfy, phone video 2026-10-30: list tint + no star + photo atop every column VERIFIED; TalkBack, Halcyon Dark, cover re-fit still open)
- [ ] List view: each row with a photo has a visible wash of the photo's color fading in from the right (it never showed in 1.215: the row divider rule hid it); the thin divider under each row is still there. No star in any list row; Save still works from the story's menu.
- [ ] Columns view on the Fold (3 columns): every column opens with a photo + 2-line summary, including the middle one; 2 columns: both do. Columns stay roughly even in height; rotating re-deals cleanly.
- [ ] Open a story from the Daily and come back: the cover headline does not jump or re-size.

## 1.218 tablet cover headline + full-width list features (2026-10-30, branch -2djkfy, unverified on phone)
- Fold unfolded, Halcyon, the Daily: the cover headline is large (not tiny print); the photo band above it is a bit shorter but still a real picture
- Fold unfolded, All Stories in List view: big-photo feature stories run across both columns, with no empty gap beside them
- A story that only partly loads says "Partial story"

## 1.219 text-only stories share a row; Fold close re-fit (2026-10-30, branch -2djkfy, unverified on phone)
- Fold, All Stories in Cards view: stories without a photo sit two or three to a line, with no tall, half-empty full-width card
- Open the app on the inner screen (List, Columns and Cards in turn), close the Fold: within about a second the feed on the cover screen looks like the normal phone layout (no wide-screen spacing, no squeezed columns, no oversized headlines). Then unfold again and check the reverse
- Same with a story open when you close the Fold, then go back to the feed

## 1.220 no half-empty rows after new stories load (2026-10-30, branch -2djkfy, unverified on phone)
- Fold unfolded, All Stories in Cards view: load new stories (tap the new-stories button or refresh). The rows in "Last hour" fill the full width, with no blank half next to two small cards

## 1.221 no empty third column on a site or folder page (2026-10-30, branch -mmwk66, unverified on phone)
- Fold unfolded, open a single site or a folder in Cards view and scroll: every row of short text headlines (time and minutes on top, no photo) fills the full width; two stories split it in half, one story spans it

## 1.222 final-pass fixes (2026-10-31, branch -mmwk66, unverified on phone)
- [ ] Fin page: hardware Back returns to the Daily (F-02), and the Undo message after "Mark all as read" is visible above it (F-01)
- [ ] Read aloud: "Best available" voice speaks with a real voice; no "No voices" message when voices exist (R-05, R-08)
- [ ] The Daily's photo cover shows the photo full-bleed behind the headline, in Halcyon and Newsprint, day and night (T-01); photo not drawn twice on the phone (T-02)
- [ ] Reader header: is there faint ghost text behind it? (T-08, left unfixed until confirmed on a phone)
- [ ] Add a site: pasted address defaults to Unfiled, or to the folder currently open (F-11)

## 1.223 ghost text + stray line (implemented, unverified on phone)
- [ ] Open any long story in pages mode, wait 3 seconds: no faint words from the next page behind the text or the "Why it matters" box (T-08)
- [ ] Turn pages right after opening: the first turn is still smooth (the pre-built turn is now fully hidden instead of 1% visible)
- [ ] Ars Technica story: no "Size Small Standard Large Width" line at the end

## Polish review preview (branch claude/polish-review, side preview https://cypressreader.github.io/cypress-preview/polish/app/) — implemented, unverified on phone
- [ ] Reader: bar shows Back · site · "N min" (total on page 1, then "N min left") · More; 2px progress rule under the bar; Save/Listen hidden under 760px (they are in More)
- [ ] Reader: kicker is site · section; byline is name · "Today, 3:21 PM" or "Oct 30" · N min; credit under the photo; dek instead of the "Why it matters" box; At a glance only when it adds rows
- [ ] Reader: doubled lead photo hidden when the body repeats it (Ars Technica story); left-aligned text on narrow columns; ending page with Next up photo, Save/Share/Open site, related; controls hide after the first page turn, middle tap shows them 3 s
- [ ] Story options sheet: Save/Share/Listen/Text, then "This story", "Send to", "<site>" groups; long-press a card for the compact menu
- [ ] The Daily: section heads without ornament/Vol. line and with "N stories · M min"; photo cards photo-above/text-below except the lead; list rows with age right and brass unread dot; sticky tab strip (no docked clone); tips as inline cards; skeleton shaped like the page; phone cover masthead band (F-01, from an unverified partial commit: check the cover closely)
- [ ] Side bar = folders with "N unread"; Saved tab has Saved · Highlights · History header; "Your reading stats" on the Daily back cover
- [ ] Settings: six tiles home; Aa sheet "Reading" with presets; theme picker in families; Add a site preview with last 3 headlines and "Follow <site>"
- [ ] Speed: story opens with feed text + pale bars + hairline; slow-site note at 8 s with "Read the preview"; text-only prefetch on mobile data; fonts load as files (headline face preload)
- [ ] Look: brass only for kicker/drop cap/links in Cypress dark; labels ≥ 11px; toasts above the bottom bar, 3 s / 6 s

## Polish review: finishing pass (branch claude/polish-review, side preview /polish/app/) — implemented, checked in a desktop browser, unverified on phone
- [ ] R-11 Story so far timeline: framed like other boxes; after paragraph 2 on a phone, never at the top of column 2 on a tablet; same-day rows show only the time after the first
- [ ] R-12 Long code block in Pages: shows 12 lines with "Show all · N lines"; tapping it shows the whole block and the pages reflow; Copy sits top-right clear of the first line
- [ ] F-01 The Daily cover on a phone: one band (CYPRESS left, date · edition · number right), headline over the lead photo, first story visible without scrolling; big issue number on the back cover; tablet keeps the tall masthead
- [ ] T-08 Photo-less big cards show a hills-and-trees picture in the site's color instead of a letter
- [ ] F-08 Headlines on a wide tablet (landscape, side bar open): lead photo left, two stories stacked right, then six headlines in three ruled newspaper columns; narrow tablets keep the old layout
- [ ] R-05 Tablet page one: photo and headline on the left, story starts at the top of the right column with its drop cap

## David's phone pass 1 fixes (2026-10-31, side preview /polish/app/) — implemented, checked in a desktop browser, unverified on phone
- [ ] Saved · Highlights · History tabs open their own page (Highlights used to jump to Headlines)
- [ ] Side bar foot has the Library row again: Saved, Highlights, History, Stats
- [ ] Latest ticker readable in Cypress dark (ink band, page-colored text)
- [ ] Settings home: one list of rows with icons, nothing cut off at the right; switches clearly on (solid, dark knob) or off (outlined, small gray knob)
- [ ] Focus mode: no Hands-free button over the text until Hands-free is running
- [ ] Story page reads like 1.223: left-aligned, roomy lines, Why it matters box with brass bar under the photo
- [ ] Section banner (folder in list view) never shows the same photo as the cards right under it
- [ ] Story options (...) sheet: raised surface over a dim backdrop, rounded buttons, about half the height; Text opens Reading with a Back arrow that returns to the sheet
- [ ] Selecting text: compact card bar in the theme colors; highlights on dark pages are a light tint with a colored underline
- [ ] List view: rows without a photo are the same height as photo rows and carry a light wash in the site's color
- [ ] Card view section heads (Last hour, This morning, Earlier): faint band with a brass edge, less empty space
- [ ] The Well (photo break in The Daily): tall pictures sit side by side, wide ones side by side; a lone one takes a full row; no gaps
- [ ] Read aloud (Play Daily / Now Playing) on the Fold or a tablet from 700px wide: player left, story list right; titles in the sans face
- [ ] Settings > About CyPress > The app: Check for updates (web and Android); the About row on the Settings home says Updates · version

## 2026-11-01 polish picks (branch claude/handoff-continuation-t92lcv) — implemented, unverified on a phone
- Settings: Escape (keyboard on tablet/Chromebook) closes Settings; on the phone the Look preview now shows the cover.
- Reading sheet (Aa): Tab and Shift+Tab stay inside the sheet.
- All Stories: the top-bar view button cycles Cards → Columns → List; the Cards/Columns switch under the header is gone.
- Cards show one source mark (dot + name); the big letter on photo-less cards is faint; photo-less list rows are short.
- List view count line reads "18 stories · N unread"; Daily "Inside" strip shows one count, two buttons, the rest under More.
- Reader: no "2 min" in the bar on page 1 (byline has it); later pages still say "N min left". Listen has its label on a tablet.
- Phone text is at least 12px (bottom tab labels, section counts, site names, Daily cover labels): check nothing wraps badly.
- Quick setup now reads Simple / Full / Everything.

## 2026-11-01 view button icon (implemented, unverified on phone)
- All Stories, Medium/Large cards: the view button's icon matches the view you're in (card = Cards, three bars = Columns, rows = List); tapping still cycles Cards → Columns → List.

## 2026-11-01 design picks (all 16 kept; implemented, unverified on phone)
- All Stories (phone): lead card headline is larger, two lines (H1; phones only, tablets keep their size for photo contrast); "saved for offline" mark is a small smoked dot with a brass arrow (H2); dots between section and time spaced evenly (P2); "Last hour" header is a ruled line, no gray box (C2); date over "All Stories" is brass in Halcyon (C1).
- The Daily on a phone: edition line is two clean lines, no season, no stray dot (D1); cover quote has no second credit (D2); "Over breakfast" lines show the site in italics under the headline (D3). On a tablet the edition line stays on one line.
- Story: "From the publisher" is a thin brass rule in the reading typeface (R1); date line says Today / Yesterday / Oct 30 and "6 min read" (R2); site name in the top bar isn't cut off on a phone (M1); no paper-stack lines on the page edge on a phone (M3); page turning unchanged.
- Empty/offline pages: display-serif headline, italic text, second button is an outline (S1). Failed pictures use the theme's own colors in every theme (S2, David's change).
- Settings: outline icon circles (P1). Drawer: My Feeds opens by default with 10 sites or fewer, once; folding it afterward is remembered (M2).

## 2026-11-01 1.225 Quick Reads cards (implemented, verify on tablet)
- Daily > Quick Reads on a tablet-width screen: site name and author readable on the cream cards in Halcyon and other themes; no "+1 photo" tag on these cards.

## 2026-11-02 speed fixes (branch claude/handoff-continuation-dn9q8h) — implemented, unverified on a phone
- Open a story from far down the Daily, read, go back: the list must reappear at once, in the same place, with no blank flash or hitch (the list now skips style work while a story covers it on phones).
- Side by side on the Fold (open): the list must stay visible next to the story.
- Refresh all sites: stories should arrive sooner; story photos fill in a little later, in batches.
- Coming back to the Daily: the cover headline keeps its size with no jump.

## 2026-11-02 Neural voices spike (test app "CyPress Voices test", pre-release `voices-test`) — implemented, unverified
Install the APK from the `voices-test` pre-release on GitHub. It installs next to the real app with its own data (add a few sites).
1. On Wi-Fi: Settings > Read aloud > Voice > "English (United States) · Natural voice (test)". A message says it is downloading (150 MB); the phone's voice reads meanwhile. A second message says when it's ready.
2. Set "Second voice for quotes" to "Same voice" (mixing the two engines is not handled in the spike).
3. Play a story. Note: seconds from pressing Play to first sound; any gaps between sentences or paragraphs; how it sounds; stop, pause and skip respond quickly; sleep timer still stops it; battery drain and heat over 15 minutes with the screen off.
4. On mobile data with the voice not yet downloaded: one "Wi-Fi only" message, and the phone's voice reads.
5. Highlighting follows sentences, not single words (expected for now).

## 2026-11-02 Voices test (session s2typy): reading rules, unverified on phone
- Read a story with times ("9 a.m.", "3:30 p.m."), dates ("Nov. 2"), units ("40 mph", "95°F"), titles ("Gov.", "St. Louis") and words like "read"/"record"/"increase" in the CyPress Voices test app; listen for wrong readings.
- Voices test round 3: pick each Natural voice (Heart, Bella, Nicole, Aoede, Kore, Sarah, Michael, Fenrir, Puck) and confirm the name matches the sound (woman/man); "Memphis, Tennessee" reads without a pause; pauses between sentences feel even; minimize the app for 5+ minutes: does the story repeat? Pause from the notification: does the time left stop?
- Voices test round 5 (grammar tagger, name model, section rhythm): "I read it yesterday" says "red"; names like Okonkwo/Zelenskyy sound plausible; headline slower than body; first story start delay not much longer (tagger + model load ~0.5 s extra). If none of it seems to apply, the tagger may have failed to load on Android (it falls back quietly): check logcat tag CyNeural for "en-pos"/"g2p-en".
- Read-aloud pill (www, 2026-11-02 s2typy): the bottom pill while a story is read aloud now has Pause/Resume first (then -, speed, +, x). Check: pause, resume continues from the same sentence, TalkBack names it "Pause reading aloud"/"Resume reading aloud", hidden in hands-free scrolling.
- Voices test: "Debra M. Brown" reads the initial as the letter M with no stop before Brown.

## Natural voice sizes (2026-11-02, branch claude/handoff-continuation-u2m2vl, voices-test APK) — implemented, unverified
- Settings > Read aloud > Natural voice: Off / Compact (198 MB) / Full (360 MB). Compact downloads on Wi-Fi with % progress; Natural voices then appear in Voice.
- Switching Compact <-> Full deletes the other model; Delete (confirm dialog) frees all voice files and falls back to the phone's voice.
- Phone that had the old Full download starts on Full with no re-download.

## 2026-11-02 Phone voice reading rules (branch claude/handoff-continuation-s4qfk1, voices test app) — implemented, unverified
- With an English phone voice (not Natural), read a story with "Gov.", "Sen.", "St. Louis", "Nov. 2", a dateline like "MEMPHIS, Tenn. (AP) —", and a middle initial ("Jane M. Smith"). Expect: Governor, Senator, Saint Louis, November second, "Memphis Tennessee" with no "A P", and no full stop pause after "M".
- The word highlight should still follow along (may sit on the short form while the long form is spoken). Non-English voices read the text unchanged.
- Voice list: the ElevenLabs voice shows as "English (United States) · ElevenLabs voice ★ (online)" instead of its code; several ElevenLabs voices get 2, 3... The saved choice still works (only the label changed).
- 2026-11-02 David: ElevenLabs phone voice with the new rules reads perfectly (no regression). Google voice not tried (ElevenLabs is his phone's default engine).
- 2026-11-02 David: Natural voice Compact/Full download % works; Delete removed it (only one size is kept at a time, by design). VERIFIED.
- [ ] **Paused countdown (2026-11-02, branch 4d0iqe, implemented, unverified).** Read aloud, lock the phone, tap Pause in the notification (and on headphones/watch): speech stops at once, the countdown stops and shows "N min left" (about the time left when paused). Tap Play: it resumes and counts down again. Pausing from the app first, then tapping Pause in the notification, must never restart reading.
- [ ] **Read-aloud length + sentence breaths (2026-11-02, branch 4d0iqe, implemented, unverified).** Read a story aloud in the paged reader: the notification's total time should be close to the real reading time (was ~4-5x too long: hidden page-turn copies were counted, and may have made pages repeat). With the Natural voice, each sentence ends with a short breath (~1/3 s) before the next. Pausing jumps the bar back to the start of the current sentence: that is where Play resumes.
- [ ] **Natural voice offer (2026-11-02, branch 4d0iqe, implemented, unverified).** Fresh install of the Voices test app (or Natural voice Off and never asked): the first Read aloud tap asks "Try the Natural voice?" once. Download: reading starts with the phone's voice; when the download finishes a toast says it's ready and the next story uses it. Not now: never asked again. Keyboard/TalkBack: the box takes focus and Back closes it.
- [ ] **Photo credits not read + Google voices listed (2026-11-02, branch 4d0iqe, implemented, unverified).** A story with a credit line under a picture ("ANNVIPS/Shutterstock"): new or refreshed copies don't show it, and read aloud skips it even in stories already saved. With Google as the phone's speech engine, restart the app: Settings > Read aloud > Voice lists "English (United States) · Google sfg"-style voices (may take ~10 s after launch) next to the Natural voices.
- [x] **Google voices listed: VERIFIED on the Fold 2026-11-02 (David).** After switching the phone's speech app to Google, Google voices appear in the Voice list (branch 4d0iqe, 6109bcf).

## 1.229 candidate (session 12ylye, implemented, unverified on device)
- Read aloud skips "Name / Publication" photo credits (e.g. "Stephen Radochia / Android Authority")
- Dynamic theme: no-photo boxes keep their site color while the page tint changes (no sudden jumps)
- Dynamic theme: tint changes more often, fades faster (1.6 s) and is a little richer
- Dynamic theme: page color changes only after scrolling stops (1.229 stuttered mid-scroll)
- Cards view: after closing a story read side by side, the last row's cards widen to fill (no empty columns)

## 1.231 (implemented, unverified on device)
- Settings > Feeds and backup > Report a problem: box shows details, Send says "Sent. Thank you" (needs worker STATS binding, docs/worker/INSIGHTS.md), Copy instead copies details.
- Share anonymous usage counts: turn on, restart app, after ~45 s a check-in appears on cypressreader.com/insights. "What the counts contain" shows plain list.
- Build workflow: "Build the Play Store bundle" step green and the cypress-play-bundle artifact downloads.

## Play Store prep (session 34gt7t, 2026-11-02) — implemented, unverified
- Android 16 target (API 36): app opens, edge-to-edge bars, back gesture, rotation and side-by-side on the Fold still behave.
- Play bundle (.aab) build: no "App updates" section in Settings, no install permission; phone APK still shows "App updates" and updates itself.
- Must-fix batch (34gt7t): Android Back during first-run setup goes to the previous step and never skips setup; Back on the "all caught up" page stays in the app; app data no longer in Google backup (Settings > Google > Backup shows no CyPress data after a new install).

## Check all my sites (session es6faa, 2026-11-02) — implemented, unverified on phone
- Settings > Sites & backup > Check all my sites: with 30+ sites, button shows "Checking…", phone stays responsive, then a sheet lists only broken sites (or a toast if all work). "Use new address" switches the site and it loads; Remove removes it; Back/× closes and returns focus to the button.

## 2026-11-02 (f7huqg): Report a problem in story menu
- [ ] Open a story > ... menu > "Report a problem" (bottom of the site group): the box opens with "Story: <link>" at the top of the details; Send works on the phone.

## 1.235 (2026-11-02) — implemented, unverified on phone
- [ ] Story ... menu > Report a problem opens the report box with "Story: <link>" filled in, and Send works
- [ ] 1.236: Report a problem shows a short note with folded details; Email instead opens the email app addressed to hello@cypressreader.com with typed words + details

## Session po2u0b turn 3 (2026-11-03): offline, add-site, plain words — implemented, unverified on phone (not built yet)
- [ ] Airplane mode: an "Offline" pill hangs under the top bar (phone width); an empty list says "You’re offline" with Open saved stories; pill goes away when back online
- [ ] Add a site with a made-up address: error within about 12 s ("CyPress couldn’t find stories at that address…"); offline: "You’re offline…" straight away
- [ ] Mark all as read with some stories already read: toast counts only the newly read ones; Undo works
- [ ] Settings > Sites & backup: "Import or export sites" (no OPML); sync setup says "sync service", not relay/worker
- [ ] (turn 6, unbuilt) Side bar says "My Sites"; Settings section "Sites & backup"; sort "Best first" / "By site"; setup says "Choose your sites"; Tips list has no "tap the logo" line; BBC/Guardian blurbs have no "Free to read"
- [ ] (turn 7, unbuilt) All Stories and The Daily, phone: row-style story boxes (e.g. under Last hour / Earlier) have a gap between them, never touching; tablet Cards view unchanged

## Natural voice: "read" past/present by sentence (session po2u0b-cont, 2026-11-03) — implemented, unverified on phone
- [ ] Natural voice: "They read the email." says "red"; "They read the paper every day." / "Did they read it?" / "You should read it." say "reed".
- [ ] "Officials found lead in the water pipes" says "led"; "Wind gusts topped 60 mph" says wind (air); "Voters are content" says con-TENT.
- Desktop check: scripts/check-voice.sh (71 sentences, all pass).
- [ ] New grammar tool (en-pos.bin 0.7→1.7 MB, ~7 MB in memory): Natural voice still starts quickly on the Fold and older phones; no crash on first play.
- [ ] Natural voice: "in August" says AW-gust; "prices affect people" says uh-FECT; "strong winds" (air); "trying to sow doubt" (so); "associate professor"; "suspects fired" (SUS-pects).
- [ ] Tech words, Natural voice: "macOS Tahoe" (mac O S), "OpenAI"/"ChatGPT", "GPUs", "Bluesky", "JSON", "npm", "Node.js", "LED" (L E D), "2FA".
- [ ] Tech units, BOTH Natural and phone voices (shared text cleaner): "16GB" (gigabytes), "3.5GHz", "5,000mAh" (milliamp-hours), "65W" (watts), "3nm", "RTX 5090" (fifty ninety). Highlighting still lands on the right words.

## 8nqqsu turn 2 (2026-11-03, on branch, not built)
- Site/folder page, phone, Cards view: a story card followed by a colored text box (or another card) now has a 14px gap (was touching).
- "In brief / The short ones" box: panel color + site-color border, clearly separate from the background on Halcyon dark (and check it still looks right on a light theme).

## 8nqqsu turn 4 (2026-11-03, on branch, not built)
- Save from the story's long-press menu or by double-tapping a card, while scrolled deep in a feed: the feed must not jump back or drop stories; the card just shows as saved.
- Fix how words are said: Settings > Read aloud > "Fix words", and the player's "Word said wrong? Fix it" (fills in the word being read). Add Nguyen -> win, tap Hear it, Save fix, then read a story with that name on BOTH the Natural voice and a phone voice; check word highlighting still follows on the phone voice. Remove a fix and confirm it's gone. Fixes survive app restart and come along with a backup.
- (turn 5) Refresh while in a folder (e.g. News) or one site: that folder's stories should arrive first, the other sites keep loading behind it.
- (turn 6) Keep playing OFF: open a story, Read aloud, let it finish: it must stop, not open the next story (old Daily/shelf leftovers were in Up Next). Adding a story to Up Next yourself still plays it next. Listening to the Daily still goes story to story.

## jubrvc 1.241 (implemented, unverified on phone)
- Daily cover: Play Daily + "stories left" visible above the tab bar without scrolling (Fold closed + open)
- Long-press > Mark as read/unread: feed keeps its place, card fades/unfades in place
- Halcyon dark folder/site page: "Mark read" button and "Cover story · site · time" lines read clearly
- Story "…" > Mark as unread, then back: card no longer faded
- Fix how words are said > Hear it while a story is reading aloud: does the story cut off?

## jubrvc website refresh (live, check on a real phone)
- cypressreader.com on Android Chrome: theme picker fades the page, choice remembered after reload, phone browser bar color follows
- "Get the app" bar slides up after the top buttons, hides at Install and at the end; doesn't cover the cookie-free footer links
- Laptop: QR code scans to the download

## Feed error reasons (handoff after gawgc1, turn 1) — implemented, unverified
- After the next build, with usage counts on: Insights error messages should read like "Could not fetch (timed out) in background". Errors while offline are no longer counted.

## Insights extras (s4oqfl, ships next build) — implemented, unverified on phone
- With "Share anonymous usage counts" on: Settings > Share anonymous usage counts shows the new lines (unexpected closes, seconds to stories/refresh, stutter, repeated taps, failed built-in sites, gave up).
- Force-stop the app while it is on screen, reopen: "Times the app closed unexpectedly" goes up by 1. Swiping it away from Recents after leaving it must NOT count.
- Report a problem > See the details: has a "recent taps:" line with button names only (no story titles, nothing typed).
- After sending a report, Settings shows "Your reports: 1 sent"; mark it Fixed on Insights, next day the app shows "1 fixed" and a toast.
- Daily check step E (dead built-in site -> fix branch) has never fired yet: confirm the scheduled session can push a branch.
- Report a problem: ticking 'Include the addresses of my sites' adds the site list to the details preview and the sent report; unticked sends none. Box opens unticked every time.

## AI summary (implemented, unverified) — needs Fold8 or another phone with Google's built-in AI
- Open a long English story: the box under the headline says "AI SUMMARY" with 3 points and "Made on this phone by its built-in AI. It can get things wrong." instead of "From the publisher".
- First story after install may still show "From the publisher" while the phone fetches the summary part; a few minutes later new stories show the AI summary.
- Non-English story, very short story, or a phone without built-in AI: "From the publisher" as before, no errors.
- Paged reader: the box doesn't cut off or overlap text after it appears (page count updates).
- Airplane mode: summaries still work once the summary part is on the phone.

## AI summary status line (implemented, unverified) — branch claude/handoff-continuation-rnwh2j
- Settings > Reading, bottom: "AI summary" line shows Ready / Getting ready / Not available on this phone (Android app only; hidden on web).
- Getting ready: line nudges the phone to fetch the part; reopen Settings a few minutes later (on Wi-Fi) and it should say Ready, then long English stories show the AI box.
- Copy diagnostics (Settings) now has an "ai …" line with the status and, if off, the phone's reason.
- (11-04 rnwh2j) Opening a long English story: an "AI SUMMARY" box with three shimmering bars and "Writing a summary on this phone…" shows at once (no "From the publisher" first), then the summary types itself in over a few seconds. Page 1 doesn't jump during typing. A long summary that doesn't fit under the headline continues at the top of column 2 (no empty space under the headline). Non-English story: waiting box turns back into "From the publisher".

## AI summary reveal (1.246) — implemented, unverified on device
- Open a long English story on the Fold 8: the waiting bars show, then the gold line draws down the side while the box opens to fit and the three points fade in. Text below moves only during that half second, then stays put. With Remove animations on, the summary appears at once.

## Story text headline check + AI summary check (1.247) — implemented, unverified on device
- Open PBS NewsHour stories: no "SCETV is your local station / Change / Select Your Local Station" lines at the top; the AI summary is about the story. Spot-check a few feature stories with slow openings ("It was raining in…"): the first paragraph must still be there.
- Switching light/dark: no sky animation, switch is instant.

## Daily tabs spacing (session kq2amn, 1.248)
- Phone (cover screen) and Fold open: Today / Headlines / Brief / Sunday have even gaps, none touching, "Sunday" not cut off. Text may be slightly smaller on narrow phones.

## AI summary waits for final text (session kq2amn, 1.248)
- Open a fresh (not stored) long English story on Wi-Fi: the waiting bars stay until the full article has loaded, then the 3 points appear once. They are never shown and then redrawn.
- Stored/offline stories still get the summary straight away.

## Feed fixes 1.249 (session kq2amn)
- Add Scientific American, National Post, AP News, Axios, Space.com: each shows fresh stories. Add NYT, ABC News, The Economist, RNZ from the catalog: each loads.
- Phone-only: feeds that blocked the cloud checker (Newsweek, New Scientist, VentureBeat, Phys.org, Politico Europe, The Walrus, History Today, DPReview, SamMobile, Food52, Axios Markets): note any that fail here.

## 1.250 folder loads first (unverified on phone)
- Cold start with a big site list (~127): open a folder (e.g. News) right away. Its stories should appear within a few seconds, not stay on gray boxes with "Setting the type… N of 127 sites are in." Switch folders mid-load: the new one should fill in next.
- 1.250 return-from-story blank feed (David's video, no refresh running): suspected the app restarted while reading and the saved story cache was missing/too big. Cache save now falls back to 10 stories per site. Verify: read a story, come back, repeat in News and other feeds; if the placeholders ("Setting the type… N of N sites are in") still show, check Insights for a 'cache save' error and whether the app restarted (Diagnostics).

## Feed stuck on placeholders after a story (fix on branch claude/handoff-continuation-c0857q, unreleased)
- Sites that keep failing rest for a while and are skipped by a refresh; with no saved stories they used to count as "still loading", so a feed showed gray placeholders and "Setting the type… 74 of 127 sites are in." with nothing running. Now skipped sites are marked as resting (`state='wait'` in `loadAll0`).
- On the Fold: open a story, come back to All Stories / News / other folders. Placeholders should not stay up when no refresh is running.
- Same branch: a feed that times out or gets no answer is tried once more 1-3 s later with a 15 s limit (was one 7.5 s try). Resting sites and "come back later" sites are no longer retried 15 s after every refresh. Check: lock the phone 20+ min, unlock, open the app: fewer "didn't answer" sites than before, and no long hang.
- Same branch: Newsprint dark is calmer: dim lines, cards closer to the background, press red labels, warm slightly dimmed photos. Check Daily, All Stories, reader, side bar in Newsprint + dark.
- Branch claude/handoff-continuation-c0857q after 1.251: when storage is full, saving settings no longer deletes every saved story (`quotaFix` keeps 10 per site, logs 'library save'). Check: fill a feed, minimize for a while (or swipe the app away), reopen: the folder should still be full, not one site's stories on a cover. If it still happens, Diagnostics error log should show 'library save' or 'cache save'.
- Branch after 1.251: highlight menu (colors / Note / Listen, then Copy / Share / Follow / Junk) stays fully on screen: below the selection, else above, else at the bottom edge. Check on the Fold: select a long block that reaches the bottom of the page, tap Junk.

## Voice, Android Auto and cypress:// links (batch or13s3, implemented, unverified)
- Android Auto: turn on Unknown sources (Android Auto settings > tap Version 10x > ⋮ > Developer settings). CyPress Reader shows in media apps; list = The Daily, then folders; picking one starts reading (also when the app was closed).
- "Hey Google, play The Daily on CyPress Reader" and "... play Tech on CyPress Reader" start the right list; "next"/"pause"/"resume" work while reading.
- Links cypress://daily, cypress://next, cypress://folder/Tech from Samsung Modes and Routines (or a browser address bar) open the app and play.
- Settings > Listen > Voice and car help opens and closes (back button too); text fits the Fold both ways.
- Lock-screen controls still behave as before (the media session is now shared and outlives the reading).
- UPDATE (same batch): Android Auto was dropped at David's request; skip the Android Auto checks above. The help row is now "Voice help".

## Sites that block the app (batch or13s3, implemented, unverified)
- Feeds that used to fail with "Could not fetch" / HTTP 403 now load; Diagnostics log shows "trying the phone browser" for them.
- Refresh stays quick when nothing is blocked; battery and data look normal after a day.

## Sites going (offline) after leaving the app mid-refresh (eldcyo, unreleased)
- Pull to refresh, then leave the app right away for a minute. Come back: sites should NOT show "(offline)" in the side bar; they refresh again on their own. Diagnostics should not list a wave of "blocked or offline … in background" sites as failing.

## 1.254: story list moves to large storage when full
- Settings, About, Diagnostics: "Library size" line now ends with "biggest parts …" and, when moved, "story list in large storage". The "cache save … exceeded the quota" errors should stop. Close the app fully, reopen: the stories from the last refresh are there (not older ones). Send the "biggest parts" line so we can see what fills the 3.7 MB library.

## 1.255: refresh speed (eldcyo)
- Pull to refresh with a few slow sites: the refresh should finish noticeably sooner than 1.254; no site should show (offline) just because it was slow.
- Scroll continuously during a refresh: the progress count should keep rising while you scroll.
- Open several stories in a row: no hitch as the reader slides in (read marks now save 1.2 s later, flushed when you leave the app).

## Story storage upgrade (review L6, branch ppo0d5, implemented, unverified on phone)
- [ ] Install over the current version with saved stories: saved and recently read stories still open offline (airplane mode), old ones too.
- [ ] Cold start (swipe the app away, reopen) feels at least as fast; Diagnostics shows no 'idb' errors.
- Note: the story database moves to version 2. Installing an OLDER build afterwards can't open it (falls back to no stored bodies; nothing is deleted).

## Coming back to the app (review R4, branch ppo0d5, implemented, unverified on phone)
- [ ] Switch away and back: the feed shows at once; a story saved from the widget still appears within ~1 s; sync and update checks still happen (a few seconds later).

## Read You borrows (branch sqed8k, turn 7) — check on the phone
- Unfold / rotate: the list cross-fades and the same story stays at the top (no jump). With "reduce motion" on it should swap instantly.
- Settings > How It Behaves: swipe left / swipe right choices (Save, Mark read, Nothing) and "Read as you scroll" (off by default). Set a swipe to Nothing and confirm the card no longer moves that way.
- Read as you scroll ON: scroll All Stories down; cards that left the top should show as read and the unread count drop. Returning from a story must not mark anything by itself.
- Folder sheet (press and hold a folder): "Open stories on the site" and "Read-aloud voice" apply to every site in the folder; toast names the folder.
- Read aloud a French or Spanish story with no site voice set: the voice should match the story's language.
- A story with an embedded <video>: shows a player with controls, nothing plays or downloads until tapped. YouTube cards unchanged.

## 1.257 Single page structure (implemented, unverified on a phone)
- Fold: open The Daily, scroll down a few screens, unfold. The list must not flash or jump; the same story (or its row) stays at the top. Fold closed again: same.
- Same check on All Stories, a site page, a folder, Headlines and Sunday.
- Rotate the phone on each of those: no flash, place kept.
- Phone look unchanged: tall lead card, rows as boxes with the picture on the left, "Keep exploring"-style strips swipe sideways, three-story groups show two up and one wide.
- Side-by-side (Fold open, story open): still redraws once when side-by-side turns on or off; that is expected.
- 1.258 follow-up: with Side by side at its default (on when the open Fold is wider than tall), unfold on The Daily / All Stories / a site page: the story pane appears, the list narrows to the phone look and keeps its place; the Daily cover and site mastheads now show inside that pane. No fade, no rebuild.

## 1.260 Unfold with the Fold's late size report (implemented, unverified on device)
- Folded, open the app on The Daily, then unfold: the side bar should not slide out and the page should not shift a moment later. It should be in its final shape at once
- Fold it again: the bottom tabs appear at once, with no wide layout showing first
- Repeat with a story open, and with Side by side set to Always

## 1.263 Fold unfold in one step (implemented, unverified on device)
- On the Fold, open and close the phone on The Daily: the cover headline/photo, the section tabs and the tab underline should land at their final size at once (no jump a moment later), and the side bar should not slide across.
- Settings → copy diagnostics → 'Shape changes' line: paste it if anything still moves.
- 1.264: same check; the redraw after the fold should come a little sooner (two whole-page restyles removed). Sticky Daily tabs must still sit right under the header after folding/unfolding.

## Windowed All Stories, stage 1 (implemented, unverified on device)
- All Stories with a big library: fling far down, then back up. No blank screens, no stories jumping while you scroll up.
- Open a story far down, close it: you land on the same story at the same spot.
- Far down All Stories, fold/unfold the phone a few times: should feel quicker than before; scroll up afterwards and check nothing jumps.
- Reading progress bars and 'new' tags on stories far up the list still show after scrolling back to them.
- Stage 2 (The Daily and Headlines too): scroll a full Daily issue down and back up, and Headlines: no blank spots, no jumps. Tap "In this issue" links: they land on the right section. The Well (photo break) still shows all its photos.
- The Well: when its photos load while it's on screen, it keeps its layout until you scroll away, then re-pairs off screen. Scrolling past it should never jump.

## 1.267 Fold keeps your place (VERIFIED on the Fold by David 2026-11-06)
- Scroll well down The Daily, unfold: the same story/photo stays at the same spot. Fold back: you're exactly where you were. Same in All Stories and Headlines. Touching the screen during the unfold lets you scroll freely.

## 1.268 (implemented, unverified on device)
- B6 bottom tabs tuck on scroll down / return on scroll up; never while typing
- B5 scroll reader: normal reading still finishes stories (3x pace allowance); Read as you scroll ignores flings
- B10 first-story gesture card wording matches real gestures (swipe down to close)
- B9 swipe-down close speed follows flick speed (code not located)
- C2 press-and-hold the ✓ button opens the older-than dialog (no system menu fighting it)
- C6 Look up opens Wiktionary in the browser from the APK
- A3 slimmer reader bar on phone: buttons still easy to hit

## C4 High Contrast theme (1.269)
- Settings > Theme > High Contrast: gray text turns black (white in dark), cards get thick black borders, tab marker black. Check light, dark and Follow phone on the Fold; check reader links are underlined.
- C3 (1.269): in page mode on a story's last page, turn once: an "Up next" card with the next headline slides up; turn again: the next story opens. Page turn feel unchanged.
- C5 (1.269): on a story with section headings, the position line at the bottom shows small marks; drag the line and it snaps to a mark and lands on that section (page and scroll modes, Fold folded and unfolded).
- A14 (1.269): unfolded Fold, The Daily/All Stories, cards side by side: the bottom lines (read time, time) sit at the same height in both cards. Wide reader with the side bar hidden: left edge tab is rounded and says "Sites".

## 2026-11-06 launch-checklist fixes (branch fuyn8e, not built yet)
- [ ] About > Advanced > Diagnostics shows only "Copy support info" and "Test sites on this phone" ("Check scrolling" and "Test suggested feeds" gone).
- [ ] Photo magazine look is always on (hidden testing switch removed): feed, folder and Saved pages look as before.
- [ ] Mark all as read (double-check icon): asks "Mark N stories as read?" when more than one is unread; Cancel leaves them; Undo toast still follows. Press and hold still offers older-than choices.
- [ ] Follow a site from search: it lands in no folder (no "Unfiled" folder made). An old "Unfiled" folder is gone after update, its sites kept.
- [ ] Long-press a site > Folder > "New folder…": name it, the site moves there and the folder shows in the sidebar.

## 2026-11-06 small fixes (branch fuyn8e, not built yet)
- [ ] "Tip: The Daily has four views" shows once on the Daily tab where it first appears and is gone after switching tab or page (not on Saved, Search, All Stories).
- [ ] Headlines stats box and Brief "in numbers" show the same new-story count and wording (morning: "new overnight", later: "new today").
- [ ] In a story on a phone: More > Save shows a "Saved" message (and "Removed from saved" when tapped again).
- [ ] Empty Saved page says where Save is (star on a card, or Save in a story's More menu).

## 2026-11-06 layout glitches (branch fuyn8e, not built yet)
- [ ] Black & White and High Contrast: Daily tabs (Today, Headlines, Brief, Sunday) have clear gaps at phone width (looked fine at 360/390 in the browser already).
- [ ] Phone: tap Search in the bottom bar: the title hides, the field says "Search stories" (or "Search saved stories" on Saved), and Search is the lit tab. Tap it again or another tab: back to normal.
- [ ] Phone on its side, story in pages: page 1 shows the photo on the left and the headline beside it (not a lone small photo). Upright phone and the Fold unchanged.

## a18 simpler setup (branch mx03wy, 2026-11-06) — implemented, unverified on phone
- Fresh install: setup shows 4 dots; Topics screen says "Pick a few topics you like" with no counter; 8 topics + "Show more topics".
- With no topic picked, "Pick a topic first" shows beside the greyed Next; after one topic, footer shows Start reading + Choose sites without scrolling.
- "Start with popular sites" on the welcome screen starts with Tech + News and shows the "Change them" toast. No theme/font step; last screen mentions Settings.

## a05/a23/a29/a33 (branch mx03wy, 2026-11-06) — implemented, unverified on phone
- Boot: the app still starts its background refresh after a phone restart and after an update (boot receiver no longer exported).
- Install works on a phone; Play pre-launch report shows no 16 KB alignment warning.
- TalkBack: closing a story returns to its card; reader "Listen" announced as "Listen to story"; side panel rows easy to tap.
- Dark Black & White / Newsprint / Aurora: big picture-less card is dark with readable white text.

## Quiet sites sleep + slot hand-back (branch mx03wy, after 1.272) — implemented, unverified on phone
- With a site that hasn't posted in weeks: an automatic refresh skips it for 3 hours; pull to refresh still checks it; opening that site checks it.
- With a site that blocks the app (bot check): the other sites keep filling in while the phone browser works on it.

## a33 leftovers (branch mx03wy, 2026-11-06, commit 1595dbb) — implemented, unverified on phone
- Fresh install, Sunday tab: shows "Longest stories so far" (3 stories) and one friendly line instead of a block of zeros.
- Add a site: the options list fades at the bottom and scrolls; last card scrolls clear of the fade.
- Select text in a story: bar says "Follow topic" and "Hide text"; color dots show tooltips; no "Highlighted" toast lingers.
- Settings hub at 360 wide: card titles and summary lines wrap to two lines, nothing cut with "…".

## Deep-dive fixes firstrun (branch mx03wy, 2026-11-06) — implemented, unverified on phone
- Offline pill sits in reserved space under the top bar and no longer covers the tab or chip row (phone, airplane mode); the "Saved ahead" chip button "Turn on Get stories ready in advance" works.
- Tips show as a thin strip above the bottom bar (not pushing the page), never over an empty page; "The Daily has four views" appears on first arrival only.
- Add a site fills the phone screen; the list scrolls inside it with the bottom fade; "More ways to add" are the last rows of the start list.
- Story "..." menu: "Listening options", "Send to…" and "Something wrong?" fold open with TalkBack (expanded/collapsed announced), and Hands-free, PDF, Kindle, Browser, both Report rows still work.
- Tapping a tab with TalkBack keeps focus on the tab (Daily and All Stories); heading navigation shows bands as level 2 and cards as level 3.
- Kindle address: a wrong address keeps the box open with the message, "Use it anyway" for a non-kindle.com address.

## Deep-dive fixes data (branch mx03wy, 2026-11-06) — implemented, unverified on phone
- B1: follow a Mastodon (@name@server) and a Bluesky (name.bsky.social) account: posts show with the start of the post as the headline; no "No stories found".
- B2: hard to fake on a phone; if a library is ever damaged, the app starts empty with the toast "Your library couldn't be read. Restore it from a backup in Settings > Sites & backup."
- B3: open the Daily between midnight and 5 AM: cover says yesterday's Evening Edition with yesterday's date and issue number.
- FR15: fresh install, stay on the welcome screen: no site is downloaded until setup is finished.
- P1/P2: with many sites, the phone settles (no warmth, no lag) within ~30 s of opening; photo-less sites (e.g. Hacker News) show photos on their 5 newest stories only.
- P3: warm start on the Daily: no visible redraw/jump ~0.5 s after the stories appear; "Inside" line is right from the start.
- P4/P5/P6/P8: tab taps feel quicker; the Daily no longer flickers every few seconds while stories download; reading aloud and the mini player still update their progress every second.
- P10 (web only): reopening the web app twice does not re-download the whole app (304), and a real update still shows the "new version" bar.
- C06: side bar on a phone: each site and folder row has a "…" that opens its settings.
- C09: Add a site > Near you: no top search box, list uses the height, Remove is a quiet text button, "Added to …" under the name.
- C11: story ... menu > Share as picture: the picture card goes to the share sheet with the link; with Shorten shared links off the message is headline + site address (no "Read this in CyPress:").
- C13: swipe a card to mark read / save: the toast has Undo and it restores the card.
- C14: Settings > Look > Dark, then pick "from 8 pm" "to 7 am": app is light outside those hours and switches within 4 minutes (or on return to the app) when the hour passes.
- C15: story ... menu > Send to… > Markdown file saves a .md; highlights export escapes * [ ] < > and writes "November 6, 2026".
- C02: Send to Kindle: the book no longer repeats the opening paragraph under the summary line.

## Deep-dive fixes chrome (branch mx03wy, 2026-11-06) — implemented, unverified on phone
- R6/F13: on a phone (and a phone on its side) scroll the Daily down: the title bar slides away with the bottom tabs, the Today/Headlines/Brief/Sunday tabs move to the very top; scroll up a little and the bar comes back. Check pull-to-refresh, "In this issue" jumps and closing a story still behave, and nothing slides with Reduce motion on.
- FR01: on a narrow phone the top bar shows at most three icons; the "..." button swaps the title for Mark all as read and Switch layout; long site names shrink one size before being cut.
- FR02: open Search on a narrow phone: only the menu, the box and its button show; the button is fully on screen.
- F09/R3: card times read "27 min", "1 hr", "2-min read" with "·" between them; Play Daily bar says "36 stories left · about 1 hr 46 min".

## Deep-dive fixes reader (branch mx03wy, 2026-11-06) — implemented, unverified on phone
- R-01: tap a footnote number in a story (raised, small, brass): it jumps to the note in Pages and Scroll and does not open the website; 10⁶ / CO₂ show raised/lowered.
- R-03: turn the phone sideways in Pages mode: one centered column of about 65 characters, no text from the next page peeking at the edges, page turns still line up.
- R-08: in Scroll mode a tap anywhere on the text only shows/hides the controls; it never jumps a screenful.
- R-13: Listen to a story in Pages mode with a real voice: the pill (now with a Previous paragraph button on its left) never covers the line being read; when reading stops the page grows back.
- R-14: the site name in the reader bar and the Aa sheet's close button are easy to hit with a thumb; the bar looks unchanged.
- C01: with a Bluetooth keyboard, N / P in a story open the next / previous story (← → still turn pages).
- C12: the ... menu's "Hide text" is grayed out with "(select some text first)" until text is selected; with a selection it hides it (check whether opening the menu keeps the phone's selection).

## Deep-dive fixes design2 (branch mx03wy, 2026-11-06) — implemented, unverified on phone
- R5/F11: on the unfolded Fold (and a tablet held sideways) All Stories shows the top story over two thirds with a "Next up" column beside it, single stories as side-by-side picture + text, summaries no wider than about 68 characters. Fold and unfold with a story list open: the layout switches without a redraw and the list stays in place; open a story and go back: you land on the same card.
- R7: each of the 7 themes now has its own look beyond color (Newsprint square corners + ink hairlines, Cypress brass rules + small-caps site names, Coast more room in cards, High Contrast thick borders + bold labels, Black & White square, Sepia Rosewood italic site names, Aurora rounder corners + soft shadow). Check each theme light and dark on the phone for anything that looks broken or hard to read.

## Deep-dive fixes design1 (branch mx03wy, 2026-11-06) — implemented, unverified on phone
- R1/F04: on the phone, the lead story's headline is clearly bigger (about 28 px) than secondary stories (20 px) and rows (17 px), at Compact/Medium/Large; section titles (Next up, Since this morning, Headlines sections, All Stories) share one look.
- R2/F08: a lead story with no photo, or whose photo fails to load, shows as type (label, big headline, two-line italic summary, time) with a thin rule, not a green block with a giant letter. Check Cypress light/dark and Aurora.
- R4/F06: on the Fold and tablets, All Stories photos sit beside the text at 3:2 (no thin strips); the opening Daily photo on the Fold is 16:9.
- F03: on the Daily cover, the three bottom-column headlines stop at three lines with "…"; the evening moon sits top right, clear of the site name.
- F10: on 768-1024 tablets, Headlines rows in narrow columns put the photo on top instead of 2-3 words a line beside it.

## Books prototype (phase 0, branch claude/book-prototype, preview slot `books`) — implemented, unverified on a phone
- Settings > Downloads and Storage > Books (beta) On → "Books" appears in the side panel Library group.
- Books > Open a book file → the Android file picker offers .epub files; a Standard Ebooks or Gutenberg EPUB imports and shows its cover, title, author and chapters.
- A chapter opens instantly with no network (try in airplane mode); page turns feel the same as stories; the last page flows into the next chapter.
- A very large book (War and Peace) imports without the app freezing or crashing on a low-end phone.
- Remove this book clears it; Erase everything also removes books.

## Books (claude/book-prototype, 2026-11-07) — implemented, unverified on a phone
- [ ] "Open with CyPress" on an .epub from Files, Gmail and Downloads: app opens on Books with the book added (native `CyExtras.handleFile` copies to cache `open-book.epub`; manifest filter `application/epub+zip`). Also while the app is already open (onNewIntent).
- [ ] A 20+ MB illustrated EPUB via Open with: no freeze longer than ~1 s on open, imports.
- [ ] Listen across chapters: start Listen near a chapter's end, lock the phone: it goes on into the next chapter.
- [ ] Bookmark star in a book: lights on the bookmarked page only; Contents (tap book name, top left) lists it and goes back to it.
- [ ] Continue returns to the same page after closing and reopening the app.
- [ ] Books dialogs with TalkBack/keyboard: after closing Contents or a note pop-up, focus lands back on the book name button (top left) or the note mark.
- [ ] Plain text (.txt) and Markdown (.md) files open from the Books picker as books with chapters.

## Books batch (after 1.274): page turn on the Fold
- [ ] Two-page view, deep in a long chapter (page 15+): every swipe turns with the curl, no freeze, no repeat swipes needed (FIXES B2)
- [ ] Fold two-page view: a book chapter starts on the left page; the chapter name shows once (B4)
- [ ] ··· menu in a book shows Contents and opens the chapter list (B1)
- [ ] Tapping past a chapter's last page goes straight to the next chapter (B3)

## Books: messy-EPUB sweep (claude/book-prototype-handoff-azxnv9, 2026-11-07)
Automated (`node tests/book_messy.js`, 13 generated books, all passing) — no device needed. Worth a look on the Fold anyway:
- Open a real store EPUB (publisher free sample / free Play Books or Kobo title) and check the chapter list and accents.
- Open a comic or picture book: expect "This book has fixed pages, like a comic or picture book, and CyPress can't open that kind yet."
- Rename a .mobi and try it: expect "CyPress can't open Kindle books. Save the book as an EPUB file and add that instead."
- Open a PDF: expect "CyPress opens EPUB books, and plain text or Markdown files."

## Books: quick page turns + new book page (2026-11-07, branch claude/book-prototype-handoff-azxnv9, implemented, unverified on phone)
- In a book, tap the right edge 4 times quickly: each tap turns one page (no tap lost while the page is still curling). Same going back.
- Swipe a page, then tap right away: the tap turns the next page (it used to be ignored for about a third of a second).
- Drag a page halfway and let it fall back: it still settles back cleanly, no stuck page.
- Book page: centered cover and title, author in small capitals, brass rule, a Continue card ("Continue: Chapter 2 · N min left in this chapter"), chapter list with "read" / "you are here" / minutes. Check in Halcyon light and dark and on the open Fold.

## Books: chapters split in two show once (2026-11-07, branch claude/book-prototype-handoff-azxnv9, implemented, unverified on phone)
- Open the book whose contents showed "Chapter 2: Suspended and Undead" then "SUSPENDED AND UNDEAD": each chapter now shows once, with the full minutes (title page + text). The chapter count drops to match.
- "you are here" stays on the right chapter while reading its text; Contents in the ... menu shows the same single list and "Reading now".

## Books batch 2026-11-07 (branch, ships as 1.277) — implemented, unverified on the Fold
- Start reading on a new book opens the first real chapter (not Cover/Title Page/Imprint).
- Chapter openers: "CHAPTER" small over the number/title, lower on the page; drop cap only when the first paragraph is long.
- Top bar: "N min left in chapter"; the thin line under it fills for the whole book with small chapter ticks.
- Contents > Search this book: matches with context; tapping one opens the chapter at the match and tints it briefly.
- Last page of the last chapter: "You finished …" page, Back to your bookshelf.
- Bookshelf (3+ books): Currently reading row, Sort by; Commonplace book button once a book has a highlight; tap a passage's chapter to jump there.
- Listen in a book: sleep timer "End of this chapter" stops after the chapter (lock screen too).
- Today's Chapter (1.277): after reading part of a book, The Daily shows the card after the front page; Read today's / Keep reading opens the right chapter; Hide from The Daily and the Bookshelf switch turn it off and on.
- Magazine shortlist (branch, after 1.277): "Since this morning" rule draws itself when new stories arrive (not on reduce-motion); a story opening "LISBON —" shows Lisbon in the kicker; links in the text are small numbers with a Notes list at the end; tapping a number turns to Notes; Listen skips the numbers.
- Three looks (branch): a long opinion piece or long story with no pictures opens with a centered italic headline and roman numerals at its breaks; a story with three or more pictures shows framed pictures with italic captions and no drop cap; ordinary reports look as before.

## 1.278 reader looks (2026-11-07) — implemented, unverified on device
- [ ] A photo-heavy story opens in the Gallery look: framed pictures, italic captions with a side rule, no big first letter
- [ ] A long opinion piece or essay opens in the Essay look: centered italic title, Roman-numeral section breaks, no pull quotes
- [ ] A story starting "CITY —" shows the city as a small line above the text
- [ ] Links turn into small numbers; tapping one jumps to the Notes at the end; Listen doesn't read the numbers
- [ ] The Daily: the gold line draws across "Since this morning" when new stories come in
- [ ] (1.278 fix) Tapping the right side of a story page turns it forward with the full page-curl animation, every time (1.278 skipped it: a tap re-ran the theme and rebuilt the page)
- [ ] (1.278 fix) Your theme and card style stay as you set them after tapping through a story

## Big story alerts (2026-11-07) — implemented, unverified on device
- [ ] Settings > Notifications and widget (nav chip "Alerts", near the bottom, Android only) shows "Big story alerts" (off by default); turning it on asks for notification permission if needed
- [ ] When 3+ of your sites cover the same story within 2 hours, a notification arrives within about an hour: headline, "Big story · N of your sites are covering it: A, B and C"; tapping opens the story
- [ ] A story 2 sites call "Breaking" / "Just in" also alerts; the same story never alerts twice; no more than 3 a day; nothing during quiet hours
- [ ] Android Settings > Apps > CyPress > Notifications lists a "Big stories" category (pops up on screen by default)
- [ ] (after 1.279) Fold open, two-page story with a tall headline: a landscape photo that used to be squeezed into a thin strip across both pages now sits at the top of the left page at its own shape, headline and At a glance under it, story text starting on the right page (Slate advice column is a good test)

## Book ideas 1-4 (2026-11-07, branch claude/book-prototype-handoff-ig1gfo) — implemented, unverified on device
- [ ] Commonplace Book: "Save as file" opens the Android share sheet with `commonplace-book.md`; "Share as text" still shares the text.
- [ ] Pacing: after reading books on 2+ days (10+ min), Today's Chapter and the book's page say "About N days left at your pace of M minutes a day"; nothing shows before that, or for a finished book.
- [ ] Now playing (book): start Listen, go Back to the feed: mini player shows "Chapter …" over the book title, with Next chapter / Start of this chapter buttons; the big player shows the cover, "Open the book", and a Sleep timer menu ("End of this chapter" works).
- [ ] Book Listen with the reader closed (screen off, pocket): at the end of a chapter it goes on to the next one instead of stopping. Lock-screen next button = next chapter.
- [ ] Running heads on the Fold open (two pages): book title at top left, chapter at top right, small italic, above the page; hidden on a chapter's first page. Phone/closed: chapter name only, centered. Page turns don't jump or re-flow.
- [ ] Running heads (follow-up): chapter name only, centered, on both the Fold and the phone; the book title shows only in the top bar.

## Book listening 1-7 (branch claude/book-prototype-handoff-z8iwem, 2026-11-07), implemented, unverified on phone
- Player (tap the mini player while a book reads aloud): the list below shows the book's chapters, checks on finished ones; tapping one jumps there and keeps reading, with the screen off too.
- Under the chapter name: "13 h 31 min left in the book" (adds "at 1.5×" when sped up).
- Pause 1+ min, then resume: starts at the start of the sentence (5+ min: one sentence back; 1+ hr: two).
- After a chapter tap, Next chapter or a scrubber drag: "Go back to Chapter X, N% in" button returns there (last 5).
- Bookmark button (top of player) saves the spot the voice is at; shows in Contents > Bookmarks.
- Speed picked while a book plays stays with that book; news stories keep the everyday speed.
- Sleep timer: voice fades in the last 45 s (screen on); shaking the phone adds 10 min, or within 5 min after it stopped plays 10 more. Auto sleep timer "After 10 pm": pressing play late starts a 30-min timer. Check shake sensitivity (not too easy in a pocket/bed).

- UPDATE: Auto sleep timer removed (David: a plain sleep timer is enough). Fade + shake stay.
- Mini player: scrolling down tucks the tab bar away and the player slides down with it to the bottom edge (no gap with stories showing under it); scrolling up brings both back.
- Review fixes: Next chapter / chapter rollover keeps the mini player and the full player up; a finished audiobook stops (no rolling into news); smart rewind is books-only; "Go back" only after real jumps (Next chapter, chapter tap, scrub over 40 words).

## Keep listening while you look at another story (1.284 candidate)
- Start Listen on story A, then open story B from the feed: A keeps playing; the mini player shows at the bottom of B; B's Listen button is idle.
- Pause/resume from the mini player while B is open: controls A, B's page does not turn or scroll with A's words.
- Tap Listen on B: A stops, B starts.
- Let A finish while B is open (with something in Up next, or a book with another chapter): it waits and says "Close this story to keep listening"; close B and the next one plays.
- News story read aloud then reader closed: when it ends it now goes on to Up next (before, it stopped).
- Same with a Daily podcast story and a book chapter in the background.

## Mini player in the reader (branch, unreleased)
- Listen to a story, stay on it: the dark mini player shows at the bottom (no small pill). Play/pause, back 15, × stop work from it; tap the title to open the full player.
- Paged reader: last line on each page stays above the player. Scroll reader: the story's end scrolls clear of it.
- Hands-free reading (not read-aloud) still shows its speed pill.
- Dynamic follows the phone: with the phone in dark mode, pick Dynamic in Settings > Light, dark or Dynamic. It should come up dark (and light with the phone light), even if "Dynamic is" was set to Light or Dark before.
- Side panel: folder and site rows sit closer together and have no "…". Press and hold a folder or site still opens its settings.
- Dynamic pace (after 1.285): scroll the feed slowly. The color should follow the story a third of the way down within about half a second of stopping, including text-only stories (site color). Not jumpy during a fast fling.

## Dynamic "Match my phone" stays put + Now Playing opens the playing story (2026-11-08, unreleased)
1. Settings > Appearance: Dynamic, Dynamic is Match my phone. Switch the phone to dark, open Settings and tap around: it should still say Match my phone (app goes dark).
2. Play a story aloud, open a different story, open Now Playing. Tap the big title: the playing story opens and scrolls/turns to the spoken words.
3. Same, but tap the highlighted (playing) row in the list below: same result. Other rows still jump to that story.
4. "Open this story" now opens the playing story, not the one you were looking at.

## Players take the book cover's colors (2026-11-08, unreleased)
1. Listen to a book with a cover. Now Playing: background tinted from the cover; light in light mode, dark in dark mode; text and buttons readable in both.
2. Mini player: shows the book cover instead of the leaf, and the same cover tint (light/dark following the app).
3. A story with a photo: tinted from the photo. No picture: plain theme colors (slow color drift uses the theme color).
4. Switch phone light/dark while the sheet is open: it follows.

## Audiobook player extras (2026-11-08, unreleased)
1. Speed: Now Playing has − and + beside the speed chips (0.5× to 3×, steps of 0.1). An in-between speed shows as its own chip. The book remembers it.
2. Book line under the title reads "12 min left in chapter · 9 h in the book at 1.5×".
3. Skip: Now Playing > Skip (10 s, 15 s, 30 s, 1 min). Player buttons, mini player (number on the icon), headphone buttons and lock screen all use it. Lock screen forward jumps twice the skip.
4. Whole book: in a book, tap "Whole book" under the bar. The bar, times and dragging cover the whole book; dragging into another chapter goes there (Undo jump appears). Tap again for chapter only.
5. Stats: after some listening, a line above the list: "Listened today ... this week ...", or in a book "You've listened to this book for ... At your pace this week, you'll finish around <day>."
6. Android Auto: needs Android Auto's developer settings > Unknown sources ON (sideloaded app). CyPress shows in the car's media apps: "Continue listening" and "The Daily". Play/pause/skip from the car screen. Cover on the car screen for books.
7. Lock screen and notification show the BOOK COVER for books (was the logo) and the title of what's being read even if another story is open.
8. Widget: long-press home screen > Widgets > CyPress Continue listening. Shows cover, title, play/pause. Play while nothing is running opens CyPress to listen. Shows Play again after listening ends.

## Bug check fixes for 1.289 (implemented, unverified on phone)
- Android Auto still lists "The Daily" and the last book/story, and tapping either starts playback (browsing now goes through a separate CyAutoBrowser service; the player service is private).
- Unplugging Android Auto does not stop playback that was started on the phone.
- Book cover appears on the lock screen, notification and Continue listening widget without the app stalling.
- Widget play button resumes a paused book (not only pause); "Forward" from headphones/notification skips the same time as the setting (not double).
- Now Playing: tapping the current chapter opens the book at the spoken word; Speed chips work with arrow keys; listening stats keep counting with the screen off.

## Photo-less cards (implemented, unverified on phone)
- Stories with no photo (or a photo that fails to load) in big hero, side-by-side pair and Headlines front-page spots: headline fully visible (not cut at the top), no tall empty box above the text. Check with large phone text too.

## Audit fixes 2026-11-08 (implemented, unverified on phone; branch claude/book-prototype-handoff-nyko0x)
- Narration keeps playing while you open and read a second story, including when that story's full text arrives (before: it stopped at that moment).
- Full coverage: open it from a story, press Back once: the coverage sheet closes and the story stays; a second Back closes the story. Also with predictive back.
- Leave the app 3 to 7 seconds after a refresh finishes, force-stop it, reopen: the stories you just saw are still there (cache write no longer lost in that window).
- Wi-Fi that drops and returns several times in a minute: one normal refresh at most per minute, no full forced reload each time; list does not flicker.
- Captive-portal or dead Wi-Fi (phone says online, nothing loads): after a round where most sites time out, the Offline pill shows for a minute and sites are NOT put to rest.
- Pull to refresh while a background refresh is already running: the pull still gets fresh results, not "unchanged".
- Web app only: when the "A new version is ready" bar shows, one tap on Refresh loads the new version (not the old one); the version check no longer re-downloads the whole page on each resume.
- Reader: tap and swipe page turns still work after any page-turn hiccup (flags reset on error); curl drag in page mode still blocks vertical scrolling; vertical mode scroll starts promptly while narration plays.
- Close a story back to the feed (All Stories AND The Daily): the list lands on the same card without a visible hitch; no second hitch 2.5 s later.
- Fold/rotate: unfold while reading and while on the list; no stutter spike, columns re-deal once; two-page reader with a photo-heavy story paginates once after images land.
- First refresh after install or after clearing data: the first cards appear while other sites are still loading (not after all 40 finish).
- Background: stories that arrive while the app is hidden are drawn when you come back.

## Visual batch 2026-11-08 (David said yes to all 16; implemented, unverified on phone)
- Refresh with the drawer closed: a thin brass bar grows under the title while sites load and fades out ~0.3 s after the round ends; pull-to-refresh tree still works.
- Cold start: the first placeholder is drawn as the cover frame; the real cover fades in over it without the headline jumping.
- Settings and other dialogs rise in over 250 ms with the backdrop fading; instant when Reduce motion is on.
- Aa sheet and the narration drawer: drag the header down; past a third (or 120 px) it leaves, otherwise it springs back; header buttons still tap; focus returns; Back layer cleared.
- Press a card: it scales to 98.5% for 150 ms (no more flat dim); marking read eases the photo to gray over 400 ms; photo fade-in on load is back.
- Reader bar at 320 px wide: back/menu buttons stay 38 px, the title truncates instead.
- Halcyon light: secondary text (times, "+N sources") is one step darker; check it still reads as muted, not as body text.
- Reader: loading shimmer under the summary is 3 px; hero box is tinted before the photo arrives.
- Lead photos only zoom while near the screen; with Reduce motion on they do not zoom at all.
- Saved-for-offline badge on photo cards is a solid dark tint (no blur); on tablets/Fold the reader background is opaque (no blur of the list).
- Landscape on a phone with a camera cutout: the first and last bottom tabs clear the cutout.
- Copy: boot caption "Setting the front page, N sites to go…"; empty bookshelf is one sentence plus "Which books work?"; topic folder, empty Daily tab and failed Near you search each have a button.
- Motion token sweep (76 transitions moved to 150/250/400 ms): watch for anything that feels slower or snappier than before (page turns untouched).

## Press-to-load + habit preload 2026-11-08 (implemented, unverified on phone)
- Tap a story that was NOT preloaded (e.g. on mobile data): it should open a little quicker than before; with Double-tap to save on, the 330 ms wait now overlaps the download.
- Scroll the list fast with your thumb: no extra data use (a scroll cancels the press before anything is fetched).
- Long-press a card for quick actions: works as before (the story may start downloading in the background; harmless).
- After opening 20+ stories, the background download (Wi-Fi) fills stories from the sites you actually open first; sites you never open are left until last.

## Error log, email intake 2026-11-08 (implemented, unverified on phone)
- Settings > Report a problem > "See the details that are sent": recent errors now end in @LINE and include "promise:" lines for failed background work; up to 40 lines.
- Send an email to hello@cypressreader.com from a phone (with a screenshot attached): it should still arrive in Gmail AND appear on cypressreader.com/insights marked @ with a Reply button; the attachment is listed by name only.
- Story "..." menu: pull the brass grip bar at the top of the sheet down. A long pull closes it, a short pull springs back (David 2026-11-09: it would not move). Pulling on the rows still scrolls the list.
- Press-to-load after the bug check: a press only ever uses the direct route (no helper services) and never on mobile data. A very slow scroll start can still begin one direct fetch; that is expected.

## Sweep 2026-11-09 (1.294 branch)
- Bookshelf tiles show "· N% read" or "· Finished" after the chapter count; check with one book partly read and one finished (real device, Books screen).
- Page pad A−/A+ buttons now announce "Smaller text" / "Larger text" with TalkBack.
- Email to hello@ with a large screenshot attached before the text: the Insights report should still carry the text (worker reads up to 6 MB now). Live worker needs a redeploy for this.
- Reader: open the ... menu → Text and appearance, then tap the story text once. The sheet should close and the top bar must stay visible (before, the same tap also hid the controls).
- Phone: open the sites drawer with the top-left button, press Escape on a keyboard (or Back): drawer closes and focus returns to that button.

## High contrast switch (2026-11-09, branch)
- Settings, Look: the theme tiles no longer include High Contrast. Tap Black & White: a "High contrast" switch appears right under its row. Turn it on: gray text goes pure black, lines get thicker, read stories stop fading. Check with TalkBack that it reads as a switch named "High contrast".
- Pick another theme: the switch disappears. Back to Black & White: it is still on.
- Someone already on High Contrast before the update: after installing, the screen looks the same, the Black & White tile is selected, and the switch is on.
- Same in dark mode (Always dark): high contrast shows white on black.

## 1.296 (2026-11-10) — implemented, unverified on device
- Fold unfolded, All Stories, Cards view: scroll through several loads; no row of 3 photo cards with an empty 4th slot
- A story card whose label had "&AMP;" now reads "Privacy & Security"

## Dynamic theme upgrades (2026-11-10, on branch, NOT built) — implemented, unverified on device
- Open a story with a colorful picture in Dynamic: label and big first letter take a second color from the picture, quotes get a soft wash; text stays easy to read in light and dark
- The Daily in Dynamic: glow, tab bar and the line under each section heading change color per section (front red, quick reads teal, deep dives indigo, quiet green, more orange)
- Cards view, Medium or Large size: the story nearest the middle lifts and glows; scrolling stays smooth; none in Compact, list, Columns, low-power or data-saver
- A story that just arrived has a wash of its site color that is gone by the next day (tile cards and list rows; text-only color boxes do not change)
- (ideas 12, 15, same branch) Card views in Dynamic: pictures away from the middle of the screen sit in one wash of their site color and open into full color near the middle; scrolling stays smooth on an older phone; all pictures full color in list, Columns, low-power, reduced motion. If no wash shows at all, the phone's web view is too old for it (fails safe to full color)
- Photo cards in Dynamic throw a soft shadow in the picture's own color; neighbors' glows do not run together

## Cover page in the page-turn reader (Dynamic theme, built 2026-11-10, not yet shipped)
- [ ] Dynamic theme, page-turn reading, phone (or Fold cover screen): a story with a large sharp picture opens with the picture filling most of page 1, the headline over it, and the opening lines underneath.
- [ ] The headline is easy to read over light and dark pictures.
- [ ] Turning forward and back from the cover feels the same as any other page.
- [ ] A story with a small or missing picture opens as before.
- [ ] Other themes, scrolling stories and the unfolded Fold look as before.
- [ ] Scrolling stories (Dynamic theme): a story with a large picture opens with the picture filling most of the screen and the headline over it; as you scroll, the story slides up over the picture on a plain sheet.

## Scrolling cover: summary box over the picture (after 1.298, not yet built)
- [ ] Dynamic theme, phone size, scrolling story with a large picture and an AI summary: as the story slides up, the summary box hides the picture behind it and every line stays readable.

## Cover on the open Fold / tablet (after 1.299, not yet built)
- [ ] Dynamic theme, Fold open, page-turn mode, Reading layout on Automatic, story with a WIDE large picture: the picture runs across both pages with the headline over it; the story starts on the left page under the picture and carries on at the same height on the right page (no words hidden behind the picture, no words cut off at the fold).
- [ ] Same, story with a TALL or square large picture: the picture fills the left page with the headline over it; the story starts at the top of the right page.
- [ ] A story that is still loading keeps its banner (it used to drop to the small picture). Page turn away from the cover and back looks normal.
- [ ] Wide-picture stories outside the Dynamic theme: the story now starts on the right page of the first screen, not one page later.

## Two-page Dynamic cover, option C (unshipped, for 1.300) — implemented, unverified on device
- Open Fold / tablet, Dynamic theme, page-turn mode, story with a wide picture at least 1600px across: picture fills the whole first screen, headline lower left, story on a paper sheet over the right page.
- Check: sheet sits clear of the hinge; page turn away and back looks right (the lifting page shows the sheet); no sliver of the picture on page 2; Follow button on the cover still taps.
- Wide pictures under 1600px still open as the banner across both pages; tall/square ones still fill the left page.

## Deep-dive audit fixes (2026-11-10, unshipped, for 1.301) — implemented, unverified on device
- [ ] Open a large EPUB from the Files app ("Open with CyPress"), ideally one stored in a cloud drive: the app stays responsive and the book appears when the copy finishes.
- [ ] Erase everything: afterwards the natural voice needs downloading again, and a site that needed the hidden browser check asks for it again (its cookies are gone).
- [ ] A site that blocks the app (bot check) still loads its stories through the hidden browser.
- [ ] Natural voice download: start on Wi-Fi, switch Wi-Fi off mid-download: it stops with a message, and continues from where it stopped when chosen again on Wi-Fi. The finished voice plays.
- [ ] Turn on the phone's own Data Saver: hourly background refresh waits for Wi-Fi.
- [ ] Translated headlines on mobile data with no language pack yet: headlines stay in the original language; on Wi-Fi the pack downloads and they translate.
- [ ] The Daily: the cover picture drift while scrolling still looks smooth (it now updates about 12 times a second, like the card pictures).
- [ ] Search finds a headline from several days ago when many sites are followed.
- [ ] Sync on two devices (both updated): Undo "Marked as read" on one, sync both: the stories stay unread on the other.
- [ ] First build after this: the "Location permission found" check passes, and the build still produces the Play bundle.
- [ ] Dynamic theme, scrolling story with a cover and "See all photos": scroll up slowly; no black corners at either side just under the photo-button sheet.

## Dynamic story looks, batch 1 (2026-11-11, unshipped, for 1.301) — implemented, unverified on device
- [ ] Dynamic theme, a short story (under about 400 words): the first three words are larger and in color, with no large first letter.
- [ ] A long opinion or picture-less essay: the first line is in small capitals.
- [ ] A long story with three or more sub-headings: each sub-heading has a large number (01, 02, 03) above it; page turning still breaks cleanly around them.
- [ ] Pull quotes in long stories: with a named speaker it sits beside a color bar with the name under it; in a story with a picture it sits on a color band with white text; otherwise centered between two thin lines. Check each is readable in light and dark.

## Dynamic story looks, batch 2 (implemented, checked headless at 390px scrolling only; unverified on a phone)
- Dynamic theme, a story with no picture and a headline of 8 words or fewer: opens on a full-screen color poster with the headline large; the story starts when you scroll.
- A story whose only picture is small (under 500px wide): picture shown small, framed and tilted like a printed photo, caption under it, headline below.
- A complete story of 150 words or fewer with no picture: "In brief" label, a rule above and below. A story marked "Partial story" must stay plain.
- An opinion or column story: italic headline under a large quotation mark, the writer's name bold.
- Every story: last sentence a little larger in italics, end mark in the story's color, "Up next" on a color panel with white text that is easy to read.
- Open Fold / tablet paged reading: none of the poster or postcard looks should appear, and page 1 should look as before.
- Read aloud, highlights and large print still work on a story with the larger last sentence.

## Dynamic story looks, batch 3 (1.301; checked headless only, unverified on a phone)
- No-picture story with a quote from a named person near the top: opens on a color block with the quote and the name; headline smaller under it.
- No-picture story with a percentage or sum of money early on: opens on the large figure with its sentence under it.
- Very long read (2,000+ words) with no lead picture: a centered title page fills the first screen ("3 parts" when it has sub-headings).
- Story with a mid-size wide picture (600-899px): picture on top, headline on a color panel under it; words on the panel are easy to read.
- Story with several figures: a "By the numbers" row of three; check the words under each figure make sense on real stories.
- Review with a score ("8/10", "four stars"): verdict box at the top. Interview: questions bold in color. "7 things" list: big numbers beside each sub-heading.
- Story with two pictures in a row: side by side; a large wide picture runs edge to edge.
- Story with 5+ pictures and little text (scrolling): each picture fills the screen with caption and "3 of 9".
- Open Fold / tablet: pull quotes sit beside the text with the words running around them; page turning still smooth.
- Read aloud does not read the opener quote, figure row or verdict box twice.

## Tablet fix after 1.301 (checked headless at 1280x800 and 1100x700 only)
- Open Fold / tablet, Dynamic theme: pull quotes sit in the column like before (no box floating beside squeezed text).
- Poster headline, title page, split opener: fill the left page, the story starts at the top of the right page. Postcard picture: left page with the headline under it.
- Page turning stays smooth from these first pages; rotating the tablet keeps the layout sensible.

## Two-page cover, slide + peek and picture first (for 1.303; checked headless at 1100x800 only, unverified on device)
Open Fold / tablet, Dynamic theme, page-turn mode, story with a wide picture at least 1600px across. The picture picks the opening, so the same story always opens the same way.
- [ ] Picture first (picture about twice as wide as tall, or with a caption or credit): page 1 is the picture alone across both pages, headline lower left, caption under the date; the first turn starts the story at the top of the left page; turning back shows the picture again.
- [ ] Slide + peek (other wide pictures): page 1 as before (picture, headline, story on the sheet over the right page). The first turn slides the sheet onto the left page with the next part of the story while the picture holds still; the right page is the picture. The next turn lifts the picture like a page and the story continues on the right page. Then normal turns.
- [ ] Turning back from page 3 lands on the two text pages; back again slides the sheet to the right and the headline returns.
- [ ] Tap the picture on page 1: the sheet slides off and the whole picture fills both pages. Another tap, a swipe or an arrow key brings the sheet back without turning.
- [ ] Swipes: a swipe on page 1 slides (no page curl); with Paper turns, dragging the picture page on the slid page curls it like a real page and can be let go to put it back.
- [ ] Reduced motion (phone setting or in-app): all of the above is instant.
- [ ] Follow button on the cover still taps; the Listen bar and progress bar count pages as before.
- [ ] The "At a glance" box no longer sits at the top of the sheet (it pushed the story to page 2 in 1.302 on this cover).
- [ ] (after the 1.303 Fold recording) Slide end: the third column must never show through the picture on the right page as the text comes back. Text now returns only after the picture is lifted (slide 900 ms, text back by about 1.2 s).

## Dynamic openings spread over pictured stories (for 1.306; unverified on device)
- [ ] Read 8+ pictured Dynamic stories on the phone: about a quarter should open on the color panel (picture over a color block with the headline), a quarter with the picture in the column (a quote or figure opening above the headline when the story has one), the rest on the cover.
- [ ] Same on the Fold open: the quarter that keep the picture in the column should not look broken on two pages.
- [ ] Reopen the same story: it opens the same way every time.

## Pull quotes and long-read captions (2026-11-11, branch, headless CSS check only)
- Paged reader (any theme, Dynamic on Fold): a pull quote near the bottom of a column moves whole to the next column/page, never split.
- Long read scrolled on phone (800+ words): a full-width picture with its caption underneath; scroll slowly: the picture must stay inside its own box and never cover the first caption line.

## 1.306 opener crash + caption credits (2026-11-11, branch, headless 412x900 only)
- Dynamic, phone: open several stories with a big picture; none may show the headline/text cut off on the right (1.306 crashed the opening picker: undefined word count). Expect a mix of cover, picture beside color panel, and picture in the column.
- Captions with a credit ("...ends badly. Anna Moneymaker/Getty Images", "Photo: X/Getty Images", "J. Scott Applewhite/AP") split once, at the sentence end, never mid-word.
- Same fix: scrolling a Dynamic story on phone works again (1.306 left the page locked).
- Long read scrolled on a low-end phone: scrolling past a full-width picture must stay smooth (clip-path now follows the parallax each frame).

## AI summary ahead + kept (2026-11-11, unshipped, headless with a fake phone AI only)
- Open a long English story, wait for its 3 points, then go to the next story with Next: it should open with its points already there (no gray waiting bars).
- Close the app fully, reopen, open a story that had a summary: points appear at once, no waiting bars.
- While reading, the app should stay smooth; no extra heat or battery drain worth noticing over a 10-story session.

## Deep-dive stability batch (2026-11-11, unshipped, headless tests only)
- [ ] Story freeze: reopen the Esquire 'James Gunn's DC Universe' story in Dynamic, scroll mode. It should not lock up (guard: opening paragraphs over 2,000 characters are skipped when looking for a quote or figure opening). If it still freezes, send Settings > About diagnostics.
- [ ] AI summary: the "Writing a summary" box never stays longer than about a minute; if the phone's AI does not answer, the publisher's description shows instead.
- [ ] Next story still opens at once after reading a story for a while (it is now prepared after the summary is written, in an idle moment).
- [ ] Long story with pictures, scroll mode: full-width pictures still reach the edges and slide gently; scrolling feels no worse.
- [ ] Web app: "A new version of CyPress is ready" > Refresh lands on the new version the first time.
- [ ] Storage full: a one-time note appears when a story cannot be kept for offline.

## Deep-dive speed, feed and story batch (2026-11-11, unshipped, headless only)
- [ ] Launch with many sites: first screen appears no later than before; ready dots and offline text still appear.
- [ ] After launch the list no longer blinks every few seconds while photos arrive (photos now land one site at a time).
- [ ] Pull-to-refresh on Android still brings new stories from every site (it now asks each site "anything new?" first). Watch for a site that looks stale.
- [ ] Reading minutes and streak still count after reading a story and closing the app.
- [ ] Web app: after an update the fonts are still there offline.
- [ ] Daily: Deep Dives shows one big feature then a list with big minute figures (needs 2+ long reads; the demo has one, so this layout is unseen). Volume line only on the first section. "In Short" group appears when 3+ stories have no reading time.
- [ ] Daily cover status reads "24 left · 49 min" on one line.
- [ ] All Stories on a phone: the second card of each group has a short picture band.
- [ ] Quote cards without a real quote say "From the story" and have no quotation marks.
- [ ] Story: author initials circle beside the byline; last page shows "More from <site>"; Aurora story headline is serif.
- [ ] Settings: "Flow into the next story", "Mark stories read as they scroll past", "Card layout", "List text size" read clearly and search still finds them by the old words.

## Deep-dive batch 3 (2026-11-11, unshipped, headless only)
- [ ] Aa sheet: "Dim the page" and "Warm light" sliders darken and warm the story only (not the lists), stay after reopening the app, and never block taps or page turns.
- [ ] Aa sheet and Settings show text size as "Medium · 18", not "18px".
- [ ] Mute a word from a story: asked "For a week" or "Always"; a week-long mute is gone by itself after 7 days.
- [ ] Highlights page (6+ highlights): the search box filters by quote, note, title or site as you type.

## Two-page cover: card stays a card, no line after the flip, Dynamic bars tint (2026-11-11, headless 900x1000 only, unverified on device)
- Fold open, Dynamic, paged, a story with a big picture across both pages: the first turn slides the text card to the left page and it stays the same rounded card with the picture around it (it no longer grows into a whole page).
- The right half of the picture still hides the next page's text until the second turn; no text shows through the picture.
- After the second turn both pages are plain and there is no line or shadow down the middle.
- Turning back from there returns to the opening; tapping the picture on the opening still peeks.
- Dynamic look: the top bar, the Daily tabs and the bottom bar are the same color as the page and fade with it while scrolling.

## Two-page screens: one-line Notes and end block that runs on (2026-11-11, headless 900x1000 only, unverified on device)
- Fold open, paged, a story with links: under the story there is one line "Notes · N links"; the full list is not shown.
- Tapping the line opens the list in place and the pages re-count; tapping a small note number in the text opens the list and jumps to that note.
- The end block (Next up, Save, Share, More lists) starts right under the Notes line and may continue on the next page; no piece is cut in half and the source line stays with the Next up card.
- "Read original" does not sit on a pair of pages by itself.
- Phone (one page) and scrolling mode: Notes list and end block look the same as before.

## Story variety, blank-page fix, Also new numbers (2026-11-11, headless 360x800 scrolling and 900x1000 two-page only, unverified on device)
- BLANK PAGES (phone, Dynamic): open several stories with pictures; when one opens on the picture-over-color-panel look, the text follows right under it (it used to be blank to the end), and the picture fills its half.
- Pictured stories now open three ways (color panel, quote or figure with the picture below, full cover) and two in a row never open alike.
- A story with no picture and a long headline opens on a half-page block of its color; a short headline still gets the full poster.
- A picture 500 to 599 wide opens as a small tilted postcard.
- Short stories up to 250 words say "In brief"; under six hours old they say "Just in". Long stories with headings get numbered chapters from 900 words.
- Headlines: plain tight type for news, italic for long reads. Opinion: initials in a large circle, centered italic headline.
- A story whose paragraphs start with clock times shows them down a line with "As it happened".
- NOT CHECKED AT ALL (test pictures were dropped by the reader): photo story one picture per page in page-turn mode; two pictures side by side in page-turn mode.
- Headlines tab, phone: the circled 1, 2 on the "Also new" pictures is gone. Check a wide screen still shows the numbers beside text-only rows.

## Speed changes in 1.312 (headless tests only, no phone timings)
- On Wi-Fi, open a story and wait about 20 seconds: the next three unread stories in the list should open at once with full text. On mobile data only the next one is prepared, as before.
- Watch for stutter while reading right after opening a story (three stories are now prepared in the background, one at a time). If the 1.307 freeze comes back, report it: the wait for the on-phone summary before reading ahead was cut from 45 s to 15 s.
- A slow site on Android: the backup way of fetching the story now starts after 2 s instead of 5 s.
- Refresh with many sites on Wi-Fi: ten load at once instead of six. Watch for sites failing with "too many requests".

## Picture story and side-by-side pictures with page turns (after 1.312, unreleased)
Checked headless only (412x860, 884x1104, 1280x800) with test pictures. On a real phone, Dynamic theme, page-turn mode:
- A story with five or more pictures and little text: each picture fills a page of its own with "1 of 6" and its caption over the lower edge. Wide pictures are cropped hard to the tall page: check faces are not cut off.
- A story with exactly two pictures in a row and no lead picture: the two sit side by side as equal squares (they were uneven heights on wide screens before this fix).

## Magazine touches in every theme (after 1.312, unreleased)
Checked headless only (412x860, scrolling; light, Halcyon light and dark, Black & White, Cyber Rain, Typewriter). On a real phone, in any theme other than Dynamic:
- An interview (three or more short bold questions): questions are bold in the theme's accent color with room above.
- A review whose text states a score ("four out of five stars"): "The verdict" box at the top.
- A long story (500+ words) with three figures: "By the numbers" strip about a third of the way down.
- A list story ("Five ways to ...", with exactly five sub-headings): a large number beside each sub-heading.
- Halcyon shows these in brass. Page-turn mode and two-page screens were not checked outside Dynamic.

## Picture story: wide pictures shown whole (after 1.312, unreleased)
Checked headless only (412x860 and 884x1104, page turns and scrolling). On a real phone, Dynamic theme, a story with five or more pictures and little text:
- A wide picture shows whole, nothing cut from the sides, caption beneath, "1 of 6" on or just above it. With page turns it sits in the middle of its own page.
- A tall picture still fills the page with its caption over the lower edge.
- On a slow connection a tall picture may first appear whole and switch to filling the page once it has loaded: check this does not look jumpy.

## Story-page signatures for Newsprint, Coast and Sepia Rosewood (after 1.312, unreleased)
Checked headless only (412x860 and 1280x800, page turns, light versions). Open any story in each theme:
- Newsprint, on a screen wide enough for two columns: a thin line runs between the columns. Check it during a page turn and on the Fold.
- Coast: the section label above the headline is a small color tab with white text. Check it is readable for a site with a very light or very dark color, and in the dark version.
- Sepia Rosewood: the first line of the story is italic. Check the dark version.

## Settings regrouped (after 1.312, unreleased)
Checked headless only (phone size). In Settings:
- Look: "Light, dark or Dynamic" is the first choice, above Quick setup and the looks. "Tinted photos" sits under Advanced > Theme extras.
- Stories & loading: one "Hidden stories" group (Hide stories I've read, Muted words, Hide deals and shopping) and one "Offline" group (Offline mode, Get stories ready in advance, Only on Wi-Fi, Keep photos for offline). Every switch still does what it did.
- On a wide screen the Stories & loading icon is a list with a down arrow (not looked at in a screenshot).

## Running line on phones (after 1.312, unreleased)
Checked headless only (412x860). On a real phone with page turns and "Page marks" on:
- Under each page a small line reads site, short story title and "3 of 9". Before, it sat below the screen edge.
- It must not touch the progress bar or the phone's gesture bar, and the page must not jump between page 1 and page 2.
- The page is about one line of text shorter than before to make room.

## David's recordings of 2026-11-11: cover turn, top bar, story ending (after 1.312, unreleased)
Checked headless only (900x1000 two-page, 412x860 phone). On the Fold, Dynamic theme:
- Two-page cover with the card: the first turn and the turn back are one quick fade. No empty card on the way, no empty card where it lands, no words of the next page over the picture.
- On that cover the section label and the author's name over the picture are white (they were dark on dark).
- Feed: scrolling down slides the top bar away and scrolling up slides it back (it used to pop in and out in Dynamic).
- End of a story from a site with a comment box: no stray "+", "Conversation" or "Read what readers said" lines.
- Two-page screens: the ending (Next up, Save, Share, related reads, Read original) stays on one screen; related reads are dropped if they would land alone on an extra, almost empty screen.

## Trip pack (after 1.312, unreleased)
Not verified beyond the button running without errors in a test browser. On a real phone on Wi-Fi: Settings > Stories & loading > Offline > Trip pack > Get ready now. A message says how many stories are being readied; then turn on airplane mode and check those stories open in full with pictures. On mobile data it must refuse and say to connect to Wi-Fi.

## New story looks, Dynamic only (built 2026-11-11 after 1.313, unreleased; headless only at 411x902 and 1280x800 with sample stories)
Each look is picked from the story's link, so a story always opens the same way. To see them, open many different stories in Dynamic.
- Arch window: picture in a tall arch, headline under it (about 1 in 4 stories with a large picture).
- Film strip: headline first, then a thin wide slice of the picture (wide pictures; some medium pictures). The strip stays on the left page on tablets (it does not run across both pages).
- Two-ink picture: picture in two colors, headline stepping over its lower edge (opinion pieces; some medium pictures). CHECK speed on the phone and that it looks right in dark mode.
- Framed on its own glow: small picture, sharp, on a blurred copy of itself (half of the small-picture stories; the other half stay postcards).
- One big word: huge faint word behind a short headline, no picture.
- Spec sheet: plain headline with a small facts table (no picture; tech, business, science, and about 1 in 3 others). The "At a glance" box is hidden here because it repeats the table.
- Mosaic: lead picture plus two pictures from the text as tiles, headline as a colored tile. Uses only pictures without captions, which are then not repeated in the text.
- Side strip: tall picture as a strip beside the headline. CHECK on a narrow phone: is the headline column too tight?
- Stepping start: first sentence large, stepping down in two lines (about 1 in 3 longer stories, never essays).
- Letter: paper sheet, natural line ends, italic greeting and sign-off. Triggers on a greeting first line or a sign-off last line. In tests the cleaner dropped a bare "Dear reader," line, so the sign-off is the usual trigger. CHECK with a real newsletter.
- Step by step: numbered lists of 3+ get large numerals; a short plain list before one becomes a checklist card.
- Questions answered: 3+ sub-headings that are questions get a large "?" and are listed at the top.
- Marked passages: every other long story highlights its key sentence in place instead of a pull quote.
- Plates: captioned pictures in a mount with "Plate N" (every other story with pictures, 600+ words).
- Interlude page: long reads (1,200+ words) with a quote from a named person get that quote on a full colored page mid-story. CHECK page turning before and after it on the phone and the Fold.
- Tint follows the pictures: page color moves to each picture's color as it comes into view (2+ pictures; off with data saver). CHECK it feels calm, never flashing. Not measured headless.
- Contact sheet: picture stories open with numbered thumbnails; tap one to jump to it. CHECK the jump lands on the right page in page-turn mode (tap not exercised headless).

## David's reports of 2026-11-11 after 1.314 (unreleased; headless 884x920/980 two-page only, unverified on device)
On the open Fold, Dynamic look:
- Two-page cover with the card: the first turn slides the card from the right page to the left with its words on it, and the turn back slides it home. No empty card, no blank flash, no words of the next page over the picture; the headline fades back in at the end of the turn back.
- A wide cover with the headline on the picture: the whole headline shows, even with an AI summary and a large text size (the picture was squeezed to a strip and the top lines were cut off).
- A story without a picture that opens on a color panel: the whole headline shows and long words are not split (the panel grows; its type follows the panel's width).
- The arch opening and the small-picture-over-a-color-panel opening no longer appear.
- The film strip opening (picture as a thin band under the headline) no longer appears.

## Pictures first, 1.316 work (unreleased; headless only at 411x902 and 884x1104, unverified on device)
Dynamic look:
- Phone: every story with a sharp picture opens on a picture that fills the whole first page, headline low on it. (The slow drift, P2, was removed: on the emulator it stopped pages turning.)
- Phone, scrolling mode: as the text comes up, the picture shrinks to a band that stays at the top; back at the top it is whole again. Check the band does not jitter and scrolling stays smooth.
- Open Fold: a sharp picture fills the left page and the story starts on the right (very wide panoramas still run across both pages).
- A small picture always gets the soft-glow look. A story that opens on a quote or figure shows the picture first, then the quote.
- A cover of a story with 3 or more pictures shows a count ('1 / 5'); tapping it opens the pictures.
- Pictures in the text: full width of the page on a phone; a short caption sits on the lower corner, a tap folds it to a dot and a tap on the dot brings it back (the tap must not turn the page).
- Open Fold: up to three strong pictures in a story take a page each, caption under them.
- Last page: an unused picture from the story when there is one, and Next up set over the next story's picture.
- A story whose feed sent no picture: the picture from the story's own page appears as the cover a moment after opening (not on data saver or offline).
- AI summary: a story where the phone's AI fails must show the publisher's line once and stay still (1.315: the text jumped several times a second, Gizmodo 'Universities Are Giving Up on Trying to Detect AI Cheating').
- (After 1.316, unreleased) Open Fold: wide pictures run across the pages again; only tall or square pictures fill the left page. Check the byline no longer spills onto the right page (David's Nvidia story, large text, AI summary).

## Left-page cover guard (branch, for 1.317; needs David's open Fold)
- Open Fold, Dynamic, large text, story with a tall or square picture (cover on the left page): the byline ('Today, ... read') stays on the picture, never as a dark block at the top of the right page. Headless: forcing the page height 75px too tall no longer moves the byline (it did before).
- Open Fold: wide pictures run across both pages again (wide cover), only tall/square ones take the left page.

## Whole-screen covers on two pages (branch, after 1.317; needs David's open Fold / tablet)
- Open Fold or tablet, Dynamic: a story with a large wide (or, on the Fold, square) picture opens with the picture over both pages, headline low on the left; the story starts on the next turn. Turn forward and back: no leftover picture, no blank spread.
- A portrait picture still takes the left page only. Pictures 1600px+ without a caption still open with the sliding sheet on the right.
- Slow connection: when the picture arrives late there is no empty strip down the right edge of the cover.

## Sliding cover: flash of text at the top right (branch, after 1.318; needs David's open Fold)
- Open Fold, Dynamic, a story with the sliding sheet cover: turn once (sheet slides to the left page), wait two seconds. The picture on the right must not blink out and show the next page's words for an instant (David's recording 2026-11-11, 1.316: one frame, about a second after the slide).
- Then turn again: the picture lifts away like a page as before (this one turn is now built when asked for, so check it does not start late).

## After 1.319 (work branch, not yet shipped): fixes from the outside reviews
- Open an Ars Technica story and wait for it to finish loading: it starts with the story, not the site's cookie text.
- BBC story with a second picture: the picture shows, not a line starting "![Image".
- Open Fold or tablet, a story whose picture fills the whole screen: the first turn is a flat page (no curl) and the app does not stop responding.
- With a keyboard: Tab through a story's links; the book turns to the page that holds the link, pages never sit cut mid-word.
- Sliding cover: quick double taps still land on the right page.
- An NPR story that is audio only ("3-Minute Listen"): shows the feed's short text, not the site's menu.

## 1.320
- Open Fold: turn pages through a long story with the curl on; turns should feel lighter than 1.319, most of all deep into the story, and every page must look right while it turns (nothing missing or shifted at the top of a page).
- Open Fold: a story with a sliding picture cover and one with a whole-screen picture cover: first two turns still look right, and the app keeps responding.
- Phone: page turns look the same as before (pages 2+ of a story now use lighter copies too).
- A book: turn deep into a chapter; no stray "Details" mark at the top of a page.

## On the branch after 1.320 (2026-11-12)
- Screen reader (TalkBack): open a story with pictures inside the text; a picture whose page describes it is read with that description (implemented, unverified on a phone).
- Open a BBC 'Watch: …' video story on 1.320: it should no longer show a list of other videos as the story.
- (1.322) Dynamic look, turning pages: a full-screen cover picture drifts very slowly for about 20 seconds and stops the moment you touch the screen; the page turn off the cover shows no jump in the picture. Off with Reduce motion or low power.
- Open Fold, Dynamic: a wide cover with both a publisher note and an AI summary keeps its full height; the second box starts the right page under the picture.
- Phone, any look other than Dynamic: the opening picture is taller (about a quarter of the screen) and no longer cropped to a thin strip.
- Open Fold, Dynamic, long story with no picture and a very long headline (the Guardian live page): the big headline fits on the left page and nothing overlaps the right page.
- All Stories > Top stories in tile view: same cards with pictures as For you, under the "top stories" heading; tapping a card opens that story (not a neighbor); Sections and Mark read work.
- (1.323) Open Fold, Dynamic, story with the sliding card over a whole-screen picture: swipe so the card slides left: no flicker when it lands. Turn the next page (the picture lifts away): no flicker on the first moment of the turn.

## After 1.323 (not released yet): pictures in live-update stories, Headlines speed
- [ ] The Verge live-update story (many short dated posts): its pictures are full width, not thumbnail size (headless-checked only).
- [ ] Small icons inside a list in a story still stay small.
- [ ] Headlines opens the same as before in portrait, sideways, with the side bar hidden and shown, and in split view (wide front page layout appears only when there is room).
- [ ] A quick flick across a story page always turns it (paper turn), even right after opening a story while the phone is still busy; a tap on a picture still opens the picture viewer.
- [ ] The Verge covers still look sharp on the open Fold (pictures are now asked at 2000px wide, not the camera original) and the first turn off them is quicker.
- [ ] Long-read title page (open Fold, Dynamic, no picture): headline is a centered serif with curly quotes, evenly broken lines, and still fits the left page.
- [ ] BBC 'Watch:' and sport stories no longer show a list of other videos; The Verge stories no longer end with 'Follow topics and authors'.
- [ ] Long reads with no picture (open Fold, Dynamic) open on one of three title pages: a dark spine strip, a ruled frame with the CyPress tree, or a dark band with who is speaking (only when the headline has a quotation). Headline fits the page in each.
- [ ] No new settings: on the open Fold in Dynamic, a story whose picture is under 1600px wide opens with the whole picture in a ruled frame or with the banner (the same one every time for that story); larger pictures still get the sliding cover. Both open and turn without flicker.
- (The list above shipped as 1.324 on 2026-11-12.)

## 1.325: cover card turns like a leaf
- [ ] Open Fold, Dynamic, story with a whole-screen picture and the card: swipe or tap forward. The card swings over on the middle of the book like one sheet and lands on the left page with the next words on it; the picture does not move, flicker or stutter (headless-checked only).
- [ ] Next turn: the picture fades away in place and both pages are plain text; no stutter, no headline showing through the card while it fades.
- [ ] Going back: first the picture fades back in, then the card swings back to the right page.
- [ ] Dragging slowly with a finger: the card follows the finger; letting go early drops it back.
- [ ] Page-turn style set to Slide, Fade or None, or Reduce motion on: the cover still works (card slides or jumps as before).

## 1.326
- [ ] Phone (or closed Fold), Dynamic, scrolling mode, story with a whole-screen picture: scroll down. The story slides up over the picture and the picture is gone completely; no strip of it stays at the top (headless-checked only).

## 1.327
- [ ] Just the News story (the Microsoft outage one, or any other): only the story's own paragraphs, ending with the tree mark; no "Unlock unlimited access", "Top Stories" or section lists, in page mode and in scrolling mode (checked headless against the real page).
- [ ] Same story on the open Fold in page mode: pages turn. (The stuck page from the 2026-11-13 recording was NOT reproduced; a failed page turn now falls back to a plain page change instead of sticking.)

## 2026-11-14 branch claude/handoff-continuation-he3yvg (after 1.327, not yet released): check on a phone
- Open a story with a big cover picture in the Dynamic theme, turn pages right away while the picture is still loading: every turn should animate and show the same text as the page it lands on (was: a stuck or plain page change).
- Open Fold, very long story (title page in a double frame): the headline sits inside the frame, in Pages and in Scroll.
- Hold the phone sideways and open a story with a mid-size picture: the headline is on the first page.
- In a story, More > Text > switch Pages to Scroll and back: you stay near the same place.
- Highlights: tap a story title, the story opens. Type nonsense in the search box: 'No highlights match that.'
- A book chapter: More shows Bookmark / Contents / Find in chapter and no site or rating rows.
- Stats > Your year: TalkBack announces a dialog; Back closes it.
- Restore a normal backup: followed topics are still there afterwards.
- A story that opens with one or two short paragraphs has no large first letter; one with a long first paragraph still has it.
- (branch, after 1.328) Book text size: open a book chapter, make the text bigger with Aa; open a news story: its text is the old size. Go back to the book: still the bigger size, also after closing and reopening the app.

## 1.329 (2026-11-15)
- Open Fold, side bar showing: the Saved / Highlights / History / Stats / Bookshelf labels have clear space between them.
- Keyboard attached, story open in Scroll: with a bar button focused, the arrow keys, Home and End move the text; Space presses the focused button.

## 1.330 (2026-11-15)
- Pull to refresh with a few sites that keep failing: the refresh finishes noticeably sooner; a failing site you are looking at is still tried.
- Fold open, Settings > Look: the Magazine preview shows its whole headline.
- Wide screen, story with "At a glance": its reading time matches the byline.
- Bookshelf: the "Today's chapter in The Daily" checkbox sits right next to its words.
- History on phone, open Fold and tablet: compact rows under Today / Yesterday / date headings, one column; tapping a row opens that story; other pages look as before afterwards.

## Slow drag turns the page (branch after 1.330, 2026-11-15) — implemented, unverified on a phone
- [ ] In Pages mode, drag a page slowly from the right edge to just past the middle and let go: the page turns (before, it fell back unless you dragged about 70% of the way or flicked).
- [ ] A short slow drag (about a third of the page) still falls back. Dragging across and then back before letting go still falls back.
- [ ] Open Fold (two pages): same checks.
- [ ] Picture breaks in the feed (the edge-to-edge photo every dozen stories, incl. the big split one): the headline has a thin dark outline and the source line a lighter one; words stay readable over a pale or busy part of the photo, in Halcyon and in a dark theme (David 2026-11-15 screenshots: Pope Leo / "Breaking news").

## Short-story cover card + Notes (2026-11-16, headless-checked only)
- [ ] Open Fold, Dynamic look: open a short story (an "In brief" one, about a 1-min read) with a large photo. The text card beside the picture on page 1 shows the story (or the summary box and then the story), not an empty card. Text is left-aligned and upright, not centered gray italics.
- [ ] Same, for a story that only partly loads ("Partial story" note): the text follows the note on page 1's card.
- [ ] The Brief page header (Daily brief) still looks the same: centered title, double rule on top.
- [ ] Phone: a story with links ends in one "Notes · N links" line; tapping it opens the list. Tapping a small note number in the text also opens it.

## Short feeds keep recent stories (2026-11-16, headless-checked only)
- [ ] The Verge (its feed lists only its 10 newest stories): after a day of refreshes, the site shows more than 8 stories. Stories that dropped off its feed in the last 2 days stay, up to 30. Nothing older than 2 days lingers.
- [ ] Storage: with many sites the app still opens fast and nothing about "storage full" appears.

## Deep dive 3 fixes (2026-11-16, headless-checked only)
- [ ] Open Fold and tablet: open 15 photo stories in a row from The Daily, closing each one (Back or swipe). The app must never close itself. (Before: Chromium killed the tab on about the 12th open.)
- [ ] A story with a long table (sports standings, specs) in Pages mode: the table scrolls inside its box; no rows go missing at the page edge.
- [ ] Open a story that is still loading, turn 3 pages before it finishes: you stay on that page when the full article arrives.
- [ ] In a story, tap A+ twice, then Wide, then a preset in Aa: the text you were reading stays on screen (within a paragraph or two).
- [ ] Phone sideways with Narrow width or Large print: page 1 never shows only the site name; a long code box ends with its "Show all" button on the same page.
- [ ] Phone with a keyboard or TalkBack: with the side drawer closed, Tab never lands on hidden site names; opening it moves focus into it, closing returns to the menu button.
- [ ] Settings > Manage sites > remove a site: the "Removed … Undo" message shows above the dialog and Undo works.
- [ ] Saved in Newsprint, Coast and Sepia Rosewood: the selected filter chip ("All N") shows its text.
- [ ] Dark themes: "Erase everything" is readable; Sunday cards without a photo are readable; the Headlines "Latest" ticker pauses under a finger or keyboard focus.
- [ ] Bookshelf: open a normal EPUB you already have; chapters, pictures and links still work after the stricter cleaning. (Books stored before this update are cleaned only when opened from the file again.)
- [ ] Share a story whose headline contains $ signs (e.g. "$5 for 'Ultra'"): the share page shows it.
- [ ] Pull to refresh with many sites: stories start appearing within a couple of seconds, site by site (before: nothing until almost all were in).
- [ ] Android, phone text size at 130%: story text is about as much bigger as the app's labels (before it grew about 1.7x). NOTE: if David's phone has a large text size, story text will look SMALLER after this update; the Aa sheet can raise it.
- [ ] Android: Settings > Erase everything > Save a backup first > dismiss the share sheet: a "Is your backup saved?" question appears and "Keep my data" keeps everything.
- [ ] Web app in two tabs: save a story in one, then use the other: the other says "CyPress was changed in another window" and offers Reload; nothing is overwritten.
- [ ] Near you: add a place (e.g. your town) and refresh: its stories load (before this fix a saved place never loaded any). Share one of them: the link does not contain the place name.
- [ ] Settings > Clear downloaded stories: Saved stories still open offline and Back issues are still there.
- [ ] Android morning pack notification with one story says "1 story picked from your sites".
- [ ] Next device test run: it now installs with the release manifest (install permission, widgets, services); check the report for new failures from that.
- [ ] Web app installed as an app: after this update it re-downloads itself once, then works offline as before.
- [ ] Slide and Fade page turns: two quick taps turn two pages.
- [ ] Core-only (pre-release) APK, if built: installs and refreshes normally; our own addresses stay HTTPS-only.

## Android Authority story endings (unreleased, after 1.331)
- Open the Android Authority story "Samsung's Galaxy Claw is no longer a mystery" (or any newer Android Authority story) on the Fold and page to the end: the story should stop at its last paragraph. No "Conversation / Read what readers said or add your take." and no "More reading from Android Authority" list. Implemented, unverified on a phone (the phone's copy of the page could not be reproduced in the cloud).
- Listen: play a story with an amount like "$30 billion" (also "$12.5 billion", "$2 million"): the voice should say "thirty billion dollars", not "thirty dollars billion". Implemented, unverified on a phone.

## 1.332 audio player controls
- Open the player (tap the bar at the bottom while something is being read): Speed, Sleep timer and Skip are three small buttons in one row. Tap each: its choices replace the row; pick one and the row folds back showing the new value. Tapping elsewhere in the player also folds it.
- Speed: the − and + keep the choices open (fine steps); a preset folds it. The voice should change speed.
- Skip: the number inside the back/forward arrows matches the choice (10, 15, 30, 60) and the arrows skip that far.
- Sleep timer: "15 min" shows on the button; "Story end" stops at the end of the story (in a book it says "Chapter end").
- Fold open / tablet: the three round buttons at the top of the player (car, bookmark, close) are fully visible, not cut off at the top.
- Car mode: big buttons still work; the three small buttons stay available under them.
All implemented and checked in a headless browser only; unverified on a phone.
- (unreleased, after 1.332) Phone or Fold cover screen, All Stories in Cards view: scroll down, then up a little. The top bar and the pinned section name ("Last hour") slide away and back together, with no jitter and no gap showing the stories behind. Implemented and checked headless (strip stays on the bar every frame), unverified on a phone.

## New-story dots + breaking strip (unreleased, work branch, 2026-11-16)
- Dot: open the app after being away a while. Stories newer than your last visit show a small dot after the site name; it fades a few seconds after the story has been on screen and is gone once read. Check it is visible on photo cards and in list view, on the Fold open and closed.
- Breaking strip: only when a story has breaking wording AND 3+ of your sites report it within an hour, in the last 3 hours. Shows at the top of The Daily and All Stories; tap opens the story; × hides it and it stays hidden. Simulated only in a headless browser; needs a real news day to confirm it is rare enough.

## Settings trim + Google News gate + offline picture lookup (unreleased, 2026-11-16)
- Settings: The Daily, Reading, Look, Stories and Sites pages are shorter (22 rows gone). Check nothing you use is missing, Quick setup (Simple / Full / Everything) still changes the look, and Settings search no longer finds the removed rows.
- Refresh three times within a few minutes: sites that rely on Google News headlines should stay online and keep their stories.
- Airplane mode: open a stored story that has no picture; it should open at once with no waiting.

## Sync join takes the other device's settings (unreleased, 44m0dk, 2026-11-16)
- Phone A: change the theme, turn on sync. Phone B: Settings → Join sync with A's code. B should switch to A's theme (before the fix, B kept its own because tapping Join counted as a settings change).

## Quiet sites in the Monthly tidy-up (unreleased, 44m0dk, 2026-11-16)
- With several sites you never open: The Daily shows one tidy-up card ("N sites you haven't read in a month"), no one-site "Pause it?" card on All Stories. Review: all ticked, untick one, "Pause N" count follows, Undo in the toast brings them back; "Keep all" stops the question for two months.

## Widgets batch 1 (unreleased, 44m0dk, 2026-11-16)
- Top Story: every page that turns shows its own photo (not only the first). Arrows still work.
- Headlines: resize to a small square (one story), wide and short (picture beside headline, "Next: ..." under it), large (spread as before).
- Pick a non-Halcyon theme in the app, wait a few seconds: all three widgets take its colors (Android 12+). Back to Halcyon: cream by day, green at night as before.

## Widgets batch 2 (2026-11-16, unreleased, branch claude/handoff-continuation-lrhpb6) — implemented, unverified on a phone
- The Daily widget: add it, read a story, go home: count and bar move; finish the edition: "You're done" note; after 5 AM/5 PM it says the next edition is ready.
- Top Story (4x3): Save button shows "Saved for later" toast; open the app: the story is in Saved. Listen button opens the story and starts reading aloud.
- Headlines/Ticker: dot on unseen stories; Ticker red "Breaking" label only for the app's breaking strip story.
- Continue listening: story picture behind the text, minutes left, skip back / next buttons, progress line moves while reading.
- 1.337 (unreleased): play the Daily from the Continue listening widget, close the app mid-story, tap Play again: it says "Picking up where you left off" and continues that story near the same spot (within 12 hours).

## 2026-11-17 lrhpb6: lag after closing the audio player (Fold inner screen)
- Play the Daily, close the mini player with ×, then open Settings and scroll All Stories: no multi-second freezes; the right pane shows the empty edition page, not the last story. (implemented, unverified on device)
- Long All Stories page (scroll far down, 500+ cards): opening the menu, Settings, the player and tab switches no longer freeze for seconds. (implemented, unverified on device)
- Dynamic theme (lrhpb6, after 1.337): scrolling stops without a pause when the tint changes; the glow and bars still shift per story; logo/labels/buttons change color only when a story opens or the tab changes. (implemented, unverified on device)

## Send a messy story (2026-11-17, branch claude/handoff-continuation-lrhpb6) — implemented, unverified on a phone
- Story "..." > Something wrong? > Send a messy story: optional note, Send, toast "Sent. Thank you". Checked headless with fetch stubbed (payload has u/t/raw/kept/lg).
- Needs the worker redeployed (docs/worker/share-worker.js: 1.5 MB reports with `cl`, stored under `c:<id>`, read with /api/insights?messy=list and ?messy=<t>). Until then sends over 20 KB fail with "Couldn't send".

## Send a messy story: big pages (unreleased fix after 1.339)
- On the phone, open a normal full story (e.g. MakeUseOf), ... > Something wrong? > Send a messy story > Send. Expect "Sent. Thank you" (or "Couldn't send") within about a minute, never a silent stop; then `?messy=list` shows it. 1.339 hung on "Sending…" (native fetch ignores the time limit).

## 2026-11-18 Top Story widget buttons bigger (unreleased, branch claude/handoff-continuation-ilc3hc)
- [ ] Save, Listen, Previous, Next on the Top Story widget are 44dp round buttons (were 32dp), easy to tap on the Fold.
- [ ] Arrows show a single circle (no circle inside a circle).
- [ ] Save/Listen only appear when the widget is at least 320dp wide; they never overlap the "CYPRESS · 1 / 5" pill.

## 2026-11-18 Story touches (1.345)
- [ ] Before/after slider: dragging the slider moves the split and does NOT turn the page (page-turn reader and scrolling).
- [ ] "Show spoilers" button: blurred paragraphs can't be focused or read until tapped; tap reveals them.
- [ ] Book-style numbers and small-cap initials look right in Literata on the Fold, in every theme (Magazine touches on).
- [ ] Recipe, pros/cons, ticket and Background cards never get cut off at the bottom of a page in the page-turn reader.
- [ ] Reader headline drops "Analysis:"/"Part 2 of 3" and the label shows above it; cover/hero layouts still fit.

## 2026-11-18 Title page picks (branch claude/handoff-continuation-38ykho, unreleased)
Dynamic theme, long story (2000+ words) with no picture, page-turn mode, on the Fold:
- [ ] Framed title page headline is the italic serif (was falling back to plain sans: Dynamic has no `--fd`)
- [ ] News site (name has news/politics/world) opens on the flush-left sans look (site name top, short rule, date at bottom) or the masthead band
- [ ] Words in quotation marks in a title-page headline show in the story color, italic serif
- [ ] Book title page: thin rules above/below headline, three stars under it
- [ ] Masthead band: site name in a pale band at top, serif headline left, date at bottom
- [ ] No title page headline runs past 5 lines, and no word splits; site name never cut off by the frame

## 2026-11-18 Teach fallbacks (branch claude/handoff-continuation-38ykho, unreleased)
On the phone, Add > More ways to add > Teach CyPress a site that has no feed:
- [ ] A site whose page builds its list with scripts (e.g. a Next.js news site) now offers stories instead of "Found the page, but no stories"
- [ ] A WordPress site with its feed off offers its posts, with pictures and real dates
- [ ] A site with only a sitemap offers stories with real headlines (or tidy titles from the address)
- [ ] After adding, refresh brings in new stories from that site
- [ ] (2026-11-18) Open Fold, wide picture cover with headline over it (e.g. Gizmodo): no gray strip above the picture, corners clean

## 2026-11-19 Patch notes (Nov 13 doc)
- Black & White, All Stories list: 12px margin stripe→text, text→photo, photo→edge on every row; text centered top to bottom; headlines fill the line (up to 3 lines); big-photo row text centered under its photo; SUBSCRIBER/TEASER label bigger (11px).
- Empty Bookshelf: more room above "Open a book file".
- Settings: "Look"/page headings same letter size and position in every theme (font-size-adjust cap-height .78, B&W base); top bar titles too. Tab strip flush with the header, no see-through fade at its right end.
- Daily Front Page intro: "Start here: stories covered by more than one of your sites."
- 2026-11-19 Dynamic + Quick looks: on Dynamic, the picked Quick look stays highlighted, and tapping another look changes only the cover (colors stay Dynamic).

## 2026-11-19 PM deep dive (branch preview/pm-deep-dive, NOT shipped)
- Update stall: if the download (3 min) or the installer (30 s) never answers, the bar should say "The update didn't download. Try again" instead of staying on "Updating…". Implemented, unverified (needs a real install).
- Daily preload pauses while the app is in the background (`dpOk` checks `document.hidden`): check the Daily still fills up on Wi-Fi after opening the app.
- Offline: open a story that is not stored, go back online: the full story should load by itself.
- Dynamic picture cover: the site name above the headline is now white.
- Weekly tab shows the chosen review day (Monday/Friday/Saturday) instead of always "Sunday".

## 2026-11-19 PM deep dive, round 2 (story text, preloading, refresh feedback)
- Preload on the phone (R1, needs a real build): on Wi-Fi open Settings, Report a problem and check the "Preload:" line: it should say `netKind wifi · phone says wifi true metered false` and `cap 40 of 40`. On mobile data or a hotspot it must say `netKind cell` and `cap 0`. Also confirm the build still lists no new permission (ACCESS_NETWORK_STATE comes from a merged library; `wifi` is read the same way as `metered`).
- Refresh with a site down (R12): pull to refresh with one site unreachable, the note should read "1 site didn't answer" with a Check my sites button that opens the sites list.
- Listen with no voice (R20, web only): in a browser with no speech voices, Daily Listen shows the "No voices" note once and no player bar stays up.
## 2026-11-19 PM deep dive, round 2 (navigation, story bar, settings, names, tap targets)
- On a real phone: the story bar shows Back, site name, Save, Listen, Text and More without wrapping at 360 px; Save turns gold when saved; Text opens the sheet and Back returns focus to it.
- On a real phone: the new 44 px touch areas (chips, Sections, Catch me up, Surprise me, MORE, Dismiss, queue pill, Play the Daily, onboarding chips) hit the intended control and never the neighbour.
- On a real phone: after "Start with popular sites" the tip waits until the toast has gone and sits above the Daily play bar.
## 2026-11-19 PM deep dive, round 2 (page turn and speed)
- Open Fold, Dynamic theme, story with a whole-screen picture cover: tap past the cover, tap to fade the picture, wait a second, tap again: the first page turn starts at once (no freeze), looks like every other turn, and no picture-less page flashes for a frame.
- Phone: open a long story and turn pages right away and then steadily: no hitch after opening, every tap turns exactly one page, and the turn stays a curl (not flat) after several quick turns.
## 2026-11-19 PM deep dive, round 2 (The Daily's layout and theme typefaces)
- Open Fold / tablet (landscape, side list showing): The Daily's cover runs the full width right of the side list, picture fills it with faces kept in, headline, intro, three story lines in a row and the play bar all readable, nothing overlapping, cover about one screen tall; phone cover unchanged.
- Phone: scroll The Daily's "More from your sites": after three plain rows a story with a picture shows as a picture card; with story card size Compact everything stays rows.
## 2026-11-19 PM deep dive, round 2 (story openers and reading typography)
- Dynamic theme, phone: a very short story (under about 150 words) with a big picture opens with the picture on top and the text on the same page, not a whole-page cover; check the page turn from it.
- Open Fold: a cover with a one-word headline shows it large, a very long headline stays within five lines over the picture; check after rotating.
- A story whose lead picture is small (a logo or a 120px photo) shows it at its own size, centered, in pages and scroll reading.
- Night, Dark or Dynamic: story text reads warm off-white, story pictures a little dimmer; check skin tones do not look muddy. Daily cover picture at night in Coast, Sepia Rosewood, Black & White and Aurora is slightly dimmed.
- Section headings inside a story are in the theme's accent ink and larger, day and night, readable on the phone's screen.

## 2026-11-19 Idea book batch 1 (preview/pm-deep-dive, not shipped yet)
- [ ] Fold, folded (phone width): story text is now justified with word breaks even with Compact reading on. Look for big gaps between words or three broken words in a row; if bad, phones go back to ragged (rdVars, `--hlc` '8 4 3').
- [ ] Book-style paragraphs: no blank line between paragraphs, small indent; first paragraph and first after a heading or picture start flush. Check Dynamic looks (essay, letter, live thread) still look right.
- [ ] Cover pictures: Newsprint warm black-and-white (no green), Sepia Rosewood brown/plum, Coast in color; Black & White Daily sections have a heavy bar and a big number.
- [ ] (1.351) Cypress: site names and kickers in Literata small caps (readable size?). Theme picker tiles show a small graded picture + two text lines. Aurora with Always light: ice paper, navy ink, green dawn band at the top. On Dec 1 the cover edition line starts "The December Issue ·" (may wrap to two lines on the folded phone).
- [ ] (1.352) Newsprint day: no white cards, cards still readable/separated? faint fiber visible but not dirty. Night: "Late Edition" line, slate paper. Story: "NOV. 19 —" dateline, no drop cap, column rule on the Fold open, halftone dots on pictures (no moiré?). Dynamic: foggy/gray photo gives a gray page; long no-picture headline opens plain. Dark pages: text warmer. Read the Daily to the end two days running: stamp "2 days in a row". Reduce motion: page fade.
- [ ] (1.353) Night (Always dark): Cypress lamp glow at the top (subtle, not a stain), Rosewood ember accent, Coast navy + yellow, Black & White graphite + red section number. Daily section numbers colored per theme. Newsprint section flags (box / reversed / underline / italic) on long headings; first story line in small caps.
- [ ] (1.353) T1 cover frames: Cypress brass frame, Coast white postcard border, Rosewood arched picture, Black & White photo cover becomes type-only (black), Aurora glowing headline at night, Newsprint thin keyline.
- [ ] (1.353) Velvet theme (Settings > Look > Color): day champagne, night aubergine + gold; story headlines in Playfair. Newsprint on the OPEN Fold: broadsheet front (lead left two thirds, side column, dashed fold line). Folded phone unchanged.

## 2026-11-19 (after 1.353, branch preview/pm-deep-dive) — implemented, unverified on device
- N1 (in 1.353): Newsprint Daily cover shows two boxed ears beside CYPRESS (stories/minutes left; offline count + No. right); on the phone they sit under the title.
- D2: Dynamic story page by day takes the picture's light tone, at night its shadow tone (label/first letter keep the main color).
- D7: Dynamic Daily section headings and the background glow take each section's lead picture color (fixed color until measured).
- D9: Dynamic, tapping a card grows its color to full screen (~0.5 s) as the story opens; none with Reduce motion / low power / data saver. Check it never flickers or blocks taps.
- D3: Dynamic openings follow the kind of story (live, review, interview, opinion, picture story, long read, news); two stories in a row still differ.
- D4: Dynamic live story (3+ timed entries): one steady color, newest entry on a deeper band, Key moments strip (tap jumps; check in Pages mode).
- D5: Dynamic interview: guest initials circle + "In conversation with", lighter questions in the picture's second color, one answer lifted as a pull quote with initials.
- D6: Aa sheet "This story's look: Picture / Panel / Quiet" (Dynamic, big-picture stories only); re-sets the story in place, remembered per story.
- M2: default line spacing opens up with larger text (18px unchanged).
- M9: Dynamic long story with 3+ chapters lists "In this story" chapters on page 1; tap jumps to the chapter.
- M13: Dynamic live thread: newest entry time reads "· LATEST", key moments get a filled dot on the line.
- M14: a story whose headline shares 2+ words with stories you read in the last 60 days opens with a "Previously" box (dates + titles).
- M15: a paragraph that opens with a quote mark (unindented) hangs the mark outside the text edge.
- M21: Dynamic story with 6+ pictures opens on a contact sheet; the tapped frame gets a red grease-pencil ring.
- M25: The Daily's "In this issue" starts with "Today's issue:" and up to three short headlines.
- M27: Daily section headings: The Brief in a tight sans, Deep Dives italic (not Halcyon/Coast display fonts, not Newsprint).
- F1: sites you read to the end rise in For you ("You finish most stories from X" under Why); needs 25+ history entries.
- F2: long-press menu "Fewer like this: <topic>" hides it 30 days with Undo.
- F22 (needs TWO phones): old phone Settings > Sites & backup > Move to a new phone > Show codes (codes cycle every 0.7 s, screen stays on); new phone > Scan codes: Android asks for the camera once, "Got N of M parts…", then "Copied X sites, Y saved stories and Z highlights". Check: camera permission prompt appears (Capacitor), BarcodeDetector exists in the WebView (if not, the box says to use Back up/Restore), camera light goes off after. Desk test: QR maker decoded by ZXing at versions 1-39; mocked scan merged 60 sites.
- F16: search finds words inside downloaded/saved story text (card shows the matching sentence), and inside your highlights and notes.
- F15: Saved > a collection chip opens with a cover (first picture, 'Collection · N stories', its name).
- S9: on a phone that stalls often, the lighter mode (same as low battery) turns itself on and re-checks after 14 days; Settings 'lowfx' off still wins.
- F20: the Daily widget's next story is the first unread one that fits your usual length (needs 3+ finished stories in 30 days); its source line shows '· N min'.

## M23 picture across both pages (branch claude/pm-deep-dive-handoff-oqiipt, implemented, unverified on the Fold)
- Open Fold, a story in pages with a wide photo further down: when the photo lands on a left page it spans both pages across the fold; the right page's text steps down under it and its first line sits level with the left page's first line under the photo. No word is split at the step.
- Turning pages, rotating, changing text size: the photo goes back to one page when it no longer fits cleanly; nothing overlaps the photo.
- Highlights, Listen and search still work on the paragraph that was stepped down (the gap is an empty, hidden span).

## Transcripts (branch claude/pm-deep-dive-handoff-oqiipt, next 1.356)
- A podcast transcript story (Wired "Uncanny Valley"): each speaker's name sits on a small line above what they said, lines are not stretched; normal stories with a "Name:" quote or two are unchanged.
- F8: Listen / Up Next on a podcast episode plays the episode audio (not the show notes); when it ends Up Next opens the next item. Next up card: tapping its picture opens the next story.

## 1.357 (2026-11-20) implemented, unverified on device
- Slate theme day and night (Fold, both screens): cover, cards, reader text in Inter, Settings tile
- Daily cover headline: no growth a few seconds after opening (re-measured after photo load), Velvet + Gallery cover fits
- Quick looks: cover only, theme stays; Your theme tile highlighted when no cover picked
- Newsprint: no color story pictures anywhere in the feed or reader

## 2026-11-20 p: flicker + Newsprint color (implemented, unverified on device)
- Daily tab at rest while a background refresh lands: the cover no longer blanks/fades for a frame (in-place redraw skips the .dcov fade-in).
- Folder view (Tech) refresh: the folder header photo no longer blanks for a frame (eager + sync decode); big photos swapped to their shrunk copy decode in sync.
- Newsprint (day and night): every story photo is gray, including the big headline-over-photo cards and list thumbnails in folder view.
- 2026-11-20 q: paged reader on the Fold: turning a page shows the same line breaks as the page it lands on (no line jump at the bottom right / top left), forward and back, including stories with pictures. Implemented, unverified.

## 1.363 (2026-11-20) — implemented, unverified on device
- Page turns: text at bottom-right of a page / top-left of the next must not shift as the turn lands (forward and back), incl. stories with late-loading photos.
- Newsprint logo: Pewter badge in day (gray ring, near-black badge) and night (cool gray ring, slate badge).

## Pure Black & White (2026-11-20, branch claude/pm-deep-dive-handoff-y4x3ot, unverified on device)
- Black & White theme: no color anywhere (photos, Daily cover, site names, dots, night accent), day and night.
- Page turns and scrolling stay smooth with the whole-page gray filter, on the Fold and a low-end phone.
- Dynamic theme: colors fade (about 1.6 s) instead of snapping when scrolling stops, with the phone's Remove animations on, with Reduce motion on, and in power saver.
- Add a site: the Videos group shows 12 channels; adding one fills with its videos and a video plays in the story on tap. Podcasts group: Planet Money replaced Reply All and its episodes play.

## Podcast episode: bottom player + notification player (2026-11-20, implemented, unverified on device)
- Play a podcast episode in a story, turn pages: the bottom player shows (title, show, back 15, play/pause, X). Pause works from any page.
- Go back to the list while it plays: bottom player stays; tap it to reopen the episode; X stops it.
- Leave the app / lock the screen: notification player shows the episode with play/pause, back/forward, scrubber; audio keeps playing.
- Start read aloud on another story while an episode plays: episode pauses, the player and notification switch to read aloud.
- Video cards from YouTube channels show the video's picture; adding a channel shows no "couldn't load the full articles" warning.
- Sidebar order (2026-11-20): press and hold a folder (e.g. Tech) > Keep at the top > Yes: it moves first; survives A to Z / Z to A in Settings.
- [ ] Episode player in the story (new look, 1.367): solid theme-color card with the show's picture, title, back 15 / play / ahead 30, one speed button that steps 0.8 to 2, time left, progress strip along the bottom edge. On the phone: drag the bottom strip to seek, strip does not fight page swipes, picture loads for real shows, every theme readable.
- [ ] AI summary across a page turn (1.367): on the Fold, a story whose AI summary runs past the bottom of page 1. The last point should move whole to page 2, and the text must not re-wrap about half a second after the turn lands (David's 13:51 recording, 2026-11-20).
- [ ] Podcasts (1.367): add Freakonomics Radio, Science Vs, Hard Fork, Radiolab, The Daily: each shows many episodes (was 1 to 20, Science Vs none); The Daily (20 MB list) loads on the phone in time, on Wi-Fi and on mobile data.
- [ ] Podcast sleep timer (1.367): moon button on the episode player steps Off, 15, 30, 60 min, End of episode. On the phone: playback stops on time with the screen off, sound fades in the last 45 s, shake adds 10 minutes.
- [ ] Dynamic theme, short stories and podcast episodes (1.367): taps inside the story work (player buttons, links). Before, every tap in a short story's page was swallowed.
- [ ] Darknet Diaries, The Daily, Radiolab, 99% Invisible, Hard Fork, Freakonomics, Hidden Brain (1.367): each lists episodes after adding (were dropped as off-site).
- [ ] Top-of-list download (1.367): on the phone, add The Daily and Freakonomics Radio on Wi-Fi and on mobile data: episodes appear within a few seconds; refresh keeps them. If a podcast shows nothing, check its site log for 'the top of the list didn't arrive'.
- [ ] Open a book from another app (next build): in Files or Downloads tap an .epub, choose CyPress Reader. With the app closed and with it already open: the book is added to the app and opens. (Was: app opened, no book. The file's address was cleared before the background copy read it.)
- [ ] Show cover in the episode player (next build): episodes without their own picture (Darknet Diaries, Hard Fork, Radiolab, Freakonomics) show the show's cover in the player and on the lock-screen controls. Shows added before this build get their cover after the next refresh.
- (1.369, on branch) Bookshelf: leave a book's page (cover + chapter list) open for a minute while sites refresh in the background: the page and cover must not blink. Same for the shelf of covers.
- (1.369, on branch) Episode player: an episode with no picture of its own shows a number tile (episode number, else month and day) in one of three looks; a show's episodes should not all look the same.
- (1.370, on branch) Video cards: tap '▶ Play video' on a card: the video plays inside the card (sound, full screen button work), the list does not jump or cut the video off while sites refresh, × closes it and the card comes back. Opening any story stops it.
- (1.370, on branch) Episode player picture for NPR shows (Up First): shows the real picture, not a gray 'Image' box.

## 1.371 (2026-11-21)
- Add a site > Browse topics > Videos: with MKBHD already added, the other channels show an Add button (not "Added"); add one and it appears in the side bar with its own videos.

## Video page (ready on branch 2026-11-21, ships as 1.372)
- Open a video channel (or the Videos folder): newest video is a big screen with a round play button; "Up next" strip scrolls sideways; Shorts are upright tiles; older videos are an even shelf.
- Tap an Up next video: it plays in the big screen at the top, with sound; full screen works.
- Tap a shelf video: its tile grows to full width and plays. Scroll away: the video keeps playing in a small player bottom right; × closes it.
- A Short plays upright. Do shorts really land in the Shorts row (their address must contain /shorts/)?
- Played videos are dimmed and say Watched. Tapping a title (not the picture) opens the story page.
- Sideways scrolling of the strips does not open the side bar or trigger swipe-to-save.
- List view and Compact: every video in a mixed list has a Play button.
- (after 1.372, ready on branch) Docked player is a bar at the bottom: small video, title, ×. Play a video on a video page, then open another list: the bar stays and the video keeps playing without starting over (if it starts over, the phone's browser lacks moveBefore).

## 1.373 Docked video bar (device-unverified)
- Play a video on a video page, scroll away: the player becomes a bar (video left, title, ×) and keeps playing with sound
- With the bar playing, open a different list: the video keeps playing without restarting; × closes it

## 1.374 Video bar at the bottom (device-unverified)
- Scroll away from a playing video: the bar runs full width along the bottom, on top of the tab bar on the cover screen, and hides/returns with the tabs
- Start read-aloud while a video bar is showing: the two bars stack, neither covers the other

## 1.375 Tap the video bar (device-unverified)
- Tap the video bar: the video pops up above the bar and keeps playing without restarting; its own controls and full screen work
- Tap the bar again: it tucks back; × closes from either state

## Inspection fixes on preview/page-turn-inspection (device-unverified, not on main)
- Page turn: after a full-screen cover and 4+ seconds on a page, tap to turn: no freeze (copies keep being prepared; old B1)
- Video bar: rotate / unfold while a video is docked: bar sits on the tab bar, never over it
- Shorts play upright in their tile; Play on the top list row plays the video
- Episode player: time left shows in full; messages sit above the mini player; Now playing sideways shows Play

## Inspection batch 1: video bar everywhere (preview only, 2026-11-21)
- Play a video from an ORDINARY card (not a video page), scroll away: the bar appears at the bottom and the video keeps playing (older phones may restart it once).
- Change list, then open a story: the bar stays; × closes it. Opening the video's own story closes the bar.
- Tap the bar: pop-up opens; a Short pops up upright. Scroll a video-page tile back into view: pop-up is tucked.
- A card without a picture: Play pill under the headline; playing, the card is a full 16:9 video.
- Unfolded / tablet with the side bar showing: audio bar and video bar start right of the side bar.
- Video story page: phone = player on top, then headline and text; unfolded = player alone on the left page, words on the right. Does it play there, and does turning the page keep working?

## Inspection batch 2: page turn (preview only, 2026-11-21)
- Turn BACK a page (paper turn): no hitch at the start any more? Does reading feel heavier or warmer (twice as many hidden page copies are kept ready)?
- Open a story, tap to turn at once, before it has settled: the turn may start a moment late but must never freeze.
- Slide/Fade turn back to a picture cover, tap again at once: the second tap waits for the headline to fade in.
- A story whose last words are not on the last page: caption says 'end of story', then 'last page' on the real last page.

## Inspection batch 3: audio (preview only, 2026-11-21)
- Podcast episode: tap the mini bar: the full Now playing screen opens (artwork, scrubber, back/forward, speed, sleep, car mode). Do all of them act on the episode?
- Episodes + stories in Up Next: each row says Story or Episode; tapping a later row moves on to it; when the episode ends the next one starts.
- Notification / headset next and previous with more in Up Next: next moves on, previous restarts the episode.
- Airplane mode, play an episode that is not downloaded: bar says 'Can't play this episode', Play = try again. Slow connection: 'Loading…'.
- Tabs take the player bar's color while audio or a video bar shows; Back-15 gone from the mini bar on the cover screen, title readable.

## Inspection batch 4: books + reader (preview only, 2026-11-21)
- Book: Aa sheet has no 'This story's look'; Listen says 'Listen to this chapter'; Contents shows 'Chapter I' names, 'Read' on finished ones, and 'Chapter 3 of 61 · 7 h left' at the top (is the count right for your books?).
- Story or book: after the first page turn a small handle shows where the hidden bar is; tap there, buttons return.
- Keyboard (tablet/desktop): Tab stays inside the open story.

## Inspection batch 5, first part (preview only, 2026-11-21)
- The Daily's fourth tab says Weekly whatever day is picked in Settings; its page says 'The Weekly Issue'.
- Add a site, type nonsense, tap 'Search the web': within about 12 seconds it says 'No sites found' or that the search didn't answer.

## Inspection batch 5, second part (preview only, 2026-11-21)
- Settings on the phone: open a page, Escape/back, repeat four times: Settings never closes by itself (keyboard only).
- On Saved, tap the Search tab: it searches all stories. The search button inside Saved still searches Saved.
- Story text on the Fold cover screen: still justified with split words? (It turns ragged only where the browser cannot split words.)
- Daily cover on a tall phone: three teaser rows; on a short phone still three columns. Does the cover still fit the screen?
- Small buttons (the 'i' on cards, chips, close buttons) are easier to hit; nothing nearby takes the tap by mistake?
- Add a site: no Cancel, same row style for 'More ways to add'; every titled box has the same title bar.

## 1.376 (2026-11-21): everything under 'Inspection batch 1' to 'batch 5' above shipped in this build; none of it has been tried on a phone.

## Round two inspection fixes (branch ccr-55075230-otnbgd, 2026-11-21; not merged, not in any APK)
- [ ] All Stories or the Daily on the cover screen: swipe right starting about a finger-width from the left edge, on top of a story card. The side bar opens and the story is NOT marked read (no "Marked as read" message). A right swipe from the middle of a card still marks it read.
- [ ] Phone font size set to largest, open a story > Aa: "Default / Comfortable / Large print / Dense" stay readable (two rows are fine), nothing printed over anything. Also note whether menus and tabs grow with the phone's font size at all (report item A3).
- [ ] A long pop-up message (for example the storage-full one) stays up long enough to read; short ones still leave after about 3 seconds.

## Round two picks, built so far (branch ccr-55075230-otnbgd, 2026-11-21; not merged, not in any APK)
- [ ] J1: fresh install, on the welcome screen swipe the app away, reopen: the welcome steps show again (not four sample sites). "Coming from another phone?" on the first welcome screen opens the file picker and a restored library skips setup.
- [ ] S1: a very short real story (a brief, a correction) shows its few sentences with "Short page", not "Couldn't reach the site".
- [ ] J2: type a search: one thin line with the count and "Follow this topic", results right under it.
- [ ] C2: tap a footnote number in a story: a small "Note" window shows the note; Close returns to the same page; "Go to the note" jumps.
- [ ] T1: Coast (day) Daily cover source line, Sepia Rosewood night accent labels, Newsprint night section names, Dynamic night date line in a story: all readable.
- [ ] G2: open the side bar on the cover screen, unfold, press Back once: it does something visible (no dead press). Two-page spread lines up with the hinge.
- [ ] G3: double-tap a picture inside a story: the viewer opens and stays open.
- [ ] S3: a tall picture with its caption over the dark fade: caption is white and readable.
- [ ] S4: with Android data saver on, cover cards stop their slow zoom.
- [ ] P3: Settings opens faster; Appearance & Theme still shows the six Quick looks.
- [ ] C3: Saved shows "2 highlights" on a story you marked up.
- [ ] A4: the color dot and folder arrow in the side bar are easier to hit; hint text in text boxes is darker.
- [ ] P1: reopening the app with a full library shows the first story sooner (browser stand-in: about 4.1 s instead of 5.7 s at 4x slow-down). Headlines on dark cards further down the Daily still turn white as they scroll in (no dark-on-dark headline).
- [ ] P2: open a story that has a "Previously" or "How the story developed" box: the text does not jump a moment after it appears.
- [ ] C1: a podcast episode whose show lists chapters has "Chapters" under the player; tapping one jumps there and plays; the current chapter is bold. Shows that keep chapters in a separate file load the list when "Chapters" is opened (this path was NOT tested in the browser).
- [ ] C3: More > "Add a note" in a story; the note shows on the Highlights page without a quote; More then says "Edit your note"; saving it empty removes it.
- [ ] J2: tapping a topic name still opens the full topic heading with Mute and Close; a typed search shows the thin line.
- [ ] J3: Highlights, History and Stats no longer show Mark all as read or Refresh.
- [ ] C3 video Up Next: hold two video cards > "Add to Up Next", play a third video to its end: the next queued video starts in the same player with a "Playing next" message. (End-of-video detection could NOT be tested in the cloud: the video site is blocked there.)
- [ ] C1: full-screen Now playing lists the episode's chapters under it; tapping one jumps there.
- [ ] J3: a headline longer than about 170 characters stops at eight lines; a tip strip hides while a pop-up message is showing and comes back after.
- [ ] A3 (Fold check, nothing built): set the phone's font size to largest and open the app. The code notes say the Android app already follows the phone's size. Look for: the Daily cover's CYPRESS name cut off, bottom tab labels touching, Settings labels cut. Report what you see.

## 1.377 (2026-11-21): everything under 'Round two inspection fixes' and 'Round two picks, built so far' above shipped in this build (build 442); none of it has been checked on a phone yet.

## After 1.377: three Fold reports fixed on ccr-55075230-otnbgd (2026-11-21; NOT in a build yet)
- [ ] Podcast notification: play an episode, pull down the notification bar: play/pause, back and forward are there and stay there (also with another story open and from the Home screen). Emulator test 'podcast' step passes (Android 16 image: session PLAYING, ongoing notification); a real phone and Bluetooth buttons are unverified.
- [ ] Story buttons: turn a few pages or scroll down a story: the top buttons stay. A tap in the middle still hides and shows them.
- [ ] Another app's sound while CyPress plays in the background (episode or read-aloud): after a short sound (a message tone, a short video, directions) CyPress plays again by itself within a few seconds. If the other app keeps playing for more than a minute, CyPress stays paused. NOT testable on the emulator: needs the Fold.

## Cover card flicker (2026-11-21, after 1.378, not built yet)
- Open Fold, Dynamic theme, a story that opens on a whole-screen picture with the card on the right. Turn forward: as the card lands on the left, the page must NOT flash without its picture (it did for one frame, about a second after the tap). Turn back: no frame with the card but no picture, and no frame with the picture but no card.
- Tap forward and back quickly on that cover: every tap still counts, nothing left on screen.

## Video pop-up buttons (2026-11-21, after 1.378, not built yet)
- Play a video in a card, scroll away so it becomes the bar, tap the bar: the video pops up. Two round buttons now sit above its top right corner: the arrow makes it small again, × closes it. A tap on the bar also makes it small again.
- David's report on 1.378: with the pop-up open, the bar's × at the bottom right did nothing. Could not be made to fail in the test browser. If × above the pop-up also does nothing on the Fold, say so (then taps are not reaching the player at all).
- Shorts pop-up (tall): the two buttons sit above it, not over the video.

## Video search (2026-11-21, after 1.378, not built yet)
- Open a site or folder that is all videos: a search bar sits at the top. Type a word: only matching videos show, the rest of the page hides; clear it and the page comes back. Typing must not lose letters or close the keyboard when the list refreshes.
- Type 'mkbhd': 'Marques Brownlee' shows under Channels with Follow. Tap it: toast 'Following…', it lands in the same folder, button says Following.
- Type an exact @name of a channel not in the list, tap 'Find and follow': the channel is added (this asks YouTube; needs the phone).
- 'Search YouTube for …' opens YouTube (app or browser) with that search.
- Play a video inside a story from a site that is not a video channel: 'Follow channel' shows next to ×. Tap: 'Looking…', then the channel is followed in a Videos folder and the button goes away. A video from a channel you already follow shows no such button. In the pop-up the button sits above it beside the arrow and ×.

## Wide picture over the words after unfolding (2026-11-21, after 1.379, not built yet)
- Fold closed: open a long story with pictures (800 words or more; David's was the Zune story). Unfold while it is open: pictures must stay inside their own page, never run across both pages over the words. Fold again: the scrolled look with wide pictures comes back.
- Dynamic theme, a story that opens on a whole-screen picture: after the first turn (card on the left, picture on the right) no picture caption from the hidden right page may show over the picture.
- Same check without closing the Fold: hold the open Fold sideways (list and story side by side), open a long story with pictures, turn the Fold upright: pictures stay inside their page.

## Round three fixes (built 2026-11-22, browser-checked only; check on the Fold)
Speed
- Turn pages in a story on the cover and inner screen: the turn should start at once and glide (P2). Wide-photo cover in the Dynamic theme, a story with 5+ pictures, and the "Next up" card with its picture should look as before.
- Scroll a story in scroll mode: smooth, and the time-left label still updates (P1).
- Tap Daily / Headlines / All Stories / chips: the tab lights up at once (P3). Open Settings from the phone menu: about a second, Look preview shows, scroll position kept between visits (P4).
- Phone menu slides at once; all sites listed with unread dots; long site names wrap (P5, P10).
- With Low power or Reduce motion on: open the Daily and wait for sites to answer; the cover headline must not jump (P9).
- A slow site (with a relay set) loads instead of failing (P7).
Touch and feel
- Press a card with a finger: it dips slightly, with and without Smoother scrolling (A1).
- Hold a card low on the screen, cover and inner: the menu opens, nothing fires when you lift (A2). A light tick on hold, on "Added to Up Next", and after a pull-to-refresh that brings new stories (A3).
- Scroll far down All Stories and wait for a background refresh: "N new stories · Show" appears and the top bar shows the count (A4).
- Close a story: a brief ring on the card you came from (A5). Reach the last page: "Finished · N min" appears briefly and is not over text (A6).
- Tap Listen: the button pulses until the voice starts (A9). Open a story with no picture: short fade and rise (A11).
Reading
- Cover screen: story text is ragged-right with hyphens, no big gaps; Large print on the inner screen is ragged too (G1).
- Inner screen: page numbers at the outer corners, also during and after a page turn (G9).
- A long story with a wide lead photo opens across both pages with a large headline; nothing jumps when the full text arrives; a very long headline still fits (G8).
- Last spread of a short story: the right page shows the next story; tapping it opens that story (G10).
- A picture story (5+ pictures, few words) on the inner screen: one picture per page. Judge whether this beats the old two-column gallery (G12).
- Mid-story spreads with pictures: no hole of more than about three lines at a column's foot; pictures stay next to their paragraph (G5).
- Reader top bar on the cover screen: time left is whole, site name becomes its dot (R2). Story menu labels wrap, also with Large print (R3).
- Reopen a half-read long story: "Continuing where you left off" with Start over (R4). Large print mid-story keeps your place (R9). Swipe right on page 1 after "next story" returns to the previous story's last page (R11).
Lists
- Medium size in All Stories and Weekly on the cover: small-picture rows look right (V1). Compact on the inner screen: picture-less stories are quiet rows (V11).
- Daily cover status line fits on one line on the cover screen (L10). Side bar rows are two lines from the start and do not jump (V5). Folder arrows and color dots are easy to hit (V6).
- Back from a folder, a site, Saved and Search returns to All Stories first; no wasted Back press (L4).
- Bottom player bar on the cover during real playback: title on two lines, no Previous (V12).
Listen, podcasts, video
- Start a video while an episode plays, and Listen while a video plays: the first one really stops (M1).
- Play a video on its story page, press Back: it continues in the docked video bar and can be closed (M2).
- Mixed Up Next: a video next in line plays (not read aloud); the next video starts without a tap (M4).
- Docked video bar Pause / Resume works (M9). Cover screen sideways: Now playing shows Speed, Sleep, Skip whole (M6). "Pause what's playing" in the Settings header pauses read-aloud (M12).
Settings
- Cover screen: theme tiles wrap, nothing off the side (S7). "Screen size" group on The Daily works on both screens (S4).
- Settings > The Daily: "Page layout" (Varied / Classic / Quiet / Compact) with "Card size" under it; your current look is unchanged after the update; with Large print on the cover screen the row fits; switch Compact and back to Varied (S4).

## Headline over a photo stays white (after 1.381, unverified on the Fold)
- Al Jazeera lead card (and any site with a light brand color: orange, yellow): the headline over the photo is white with its shadow, same as the kicker and time. Cause was the card's own site color behind the photo being used to pick the headline color. Check tool: `node tools/r3/ink_brand.js`.

## Book page turns feel smooth (after 1.381, unverified on the Fold)
- Open a long book chapter on the inner screen, turn 10 pages at reading pace and a few quickly: no hitch at the start of a turn, no stutter mid-turn. Stories should feel the same or better. Cause: one feed-layout rule made the browser re-check every paragraph in the app whenever a page copy was added (119 ms per copy, now 18). Tools: `GAP=6000 node tools/r3/book_turn.js`, `node tools/r3/book_count.js`.
- Headlines in Columns view, a day with four or more stories under the lead: the short summaries are still hidden there (rule rewritten, same result).

## Side bar and a resting story (after 1.381, unverified on the Fold)
- Fold open sideways (list and story side by side): open the side bar, tap the STORY half: it closes and the tap does nothing else. Same on a boxed note inside a story, the top bar, the bottom corner.
- Inner screen, story open, side bar tab at the left edge: opens and closes without a stutter; the story behind does not jump. No page copy shows through the side bar or flashes when it closes (copies are now see-through while it is open, not removed).
- Inner screen, any story with a 'next story' card on its last spread: the phone stays cool and turns stay smooth after a minute of reading (the story used to lay itself out about five times a second for as long as it was open). Tools: `node tools/r3/relayout_loop.js`, `node tools/r3/side_open.js`, `node tools/r3/side_tap.js`.

## Outside tap only closes the side bar (after 1.382, unverified on the Fold)
- Side bar open over the list, the Daily, a story, and side by side: tap a story card, a button, the bottom of a page: the side bar closes and NOTHING else happens (no story opens, no page turns). A second tap then does the normal thing. The bottom tabs are covered too while it is open. Swipe left still closes it. Tool: `node tools/r3/side_only.js` (must end ALL OK).

## AI summary box keeps its size (1.383, unverified on the Fold: needs the phone's built-in AI)
- Open a long English story never opened before: the 'AI summary' box shows its waiting bars at full size; when the three points arrive they fade in and the story text below does NOT move (pages and scrolling, cover screen and inner screen). Long points end in '…' after two lines.
- Turn the page right after the points arrive: the turning page shows the points, not the waiting bars.
- A story the AI gives up on: the publisher's description takes the same room (text may sit a few pixels off). A story with neither still closes the gap (the one remaining jump).
- Reopen the same story later: the summary shows at once at its natural size. Tool: `node tools/r3/ai_box.js` (fakes the phone's AI; must end ALL OK).

## No whole-screen picture covers (1.384, unverified on the Fold)
- Dynamic theme, inner screen, stories with very sharp wide pictures: none opens on the whole-screen picture (story on a sheet over the photo, or picture first). They open with the framed picture or the banner across both pages; no flash, no text moving as the story arrives. Phones keep their one-page picture opening. Tool: `node tools/r3/cover_pick.js`.

## AI summary line and card (1.384, unverified on the Fold: needs the phone's built-in AI; replaces 'AI summary box keeps its size')
- Open a long English story: under the headline one line reads 'AI summary … writing…' with a small spinner. A few seconds later the same line reads 'AI summary ready … Show'. The story text must NOT move at all, on the cover screen and the inner screen, pages and scrolled.
- Tap the line: a card opens over the foot of the page with the three points WHOLE (no … cuts) and the small print. Close with the ×, a tap outside, or Back: the story is still open and nothing moved.
- Turn the page and come back: the line still reads 'ready' (never 'writing…' again).
- Reopen the same story later: the line reads 'ready' at once.
- A story the AI gives up on: the line reads 'From the publisher … Show' and the card holds the publisher's description. A story with neither: the line goes blank but keeps its room (no jump).
- TalkBack: the line is one button; the card is announced as 'AI summary'; focus returns to the line after closing. Tool: `node tools/r3/ai_box.js` (must end ALL OK).

## Speed stage 1: indexed style rules (1.385, unverified on the Fold)
- Nothing should LOOK different anywhere (feed, Daily cover styles, story pages, every theme): the change only makes 132 style rules cheaper for the browser to apply.
- Feel: the app opens a little sooner, page turns hitch less, switching The Daily / All Stories is snappier. Opening a story is not faster yet (next stage).
- Tools: `node scripts/css-keys.js --check` (must say 'all keyed'), `tools/perf/cmp.sh <before.html> <after.html>`.

## Speed stage 2: highlights from the page root, no :has() on the story page (1.385, unverified on the Fold)
- Nothing should LOOK different. Check in a story: Find in story (yellow matches, orange current), Listen (word/sentence highlight follows the voice), a saved highlight in each color, text selection color, dark mode marker underlines.
- Story looks that depended on the swapped rules: wide/cover picture openings on two pages, a 'From the publisher' line with and without a top picture, pictures with captions (Dynamic theme), tables shown as cards, the 'next story' card with a picture, the page counter in the bar, the Aa pop-up, hands-free bar. Each should look as in 1.384.
- Feel: opening a story and going to the next one is quicker; page turns hitch less; the app opens sooner.
- Tools: `node scripts/css-has.js --check`, `HASCHK=1 node tools/perf/perf.js` (must print bad 0), `node tools/perf/hlcheck.js`.

## After 1.385 (not shipped yet, unverified on the Fold)
- Read aloud starts with the headline and then the story: it no longer reads the 'In this story' links or the 'Previously' list first (David 2026-11-22).
- Two pages: the 'AI summary' line alone at the top of the right column with the text starting on the next page (report 1795389974999, could NOT be reproduced in the browser): a check now re-fits the page when the line ends up there after the last fit. If the gap shows again, note whether the story had just opened, whether the headline changed size/font a moment before, and send it as a messy story.
- Pictures a site wraps in a bulleted list (report 1795389547289, a phone screenshot in a how-to): no bullets beside pictures, no empty bullets; the picture stands in the text like any other. Left for later: the caption strip is wider than a tall narrow picture, and four of that story's five pictures were not captured (lazy-loaded on the site).

## FOLD SHORTLIST (2026-11-23): 25 checks, about 20 minutes, most valuable first (numbers in brackets = the line of the full section above)
Opening and reading a story
1. Open a long story, turn 10 pages slowly and a few fast: no hitch or freeze. [2380, 2420]
2. Tap to turn right after a story opens, before it settles: it may start late but never freezes. [2291]
3. Rest 4+ seconds on a page, then tap to turn: no freeze. [2277]
4. Reopen a story you left half-read: 'Continuing where you left off' with Start over. [2380]
5. Open a long story with pictures folded, then unfold: pictures stay inside their own page. [2375]
6. No story opens on a whole-screen picture; no flash when the cover card turns. [2438, 2359]
7. Inner screen, read for a minute with a 'next story' card showing: phone stays cool, turns smooth. [2424]
8. AI summary line: 'writing…' then 'ready', the text never moves, a tap opens a card with three whole points. [2441]
Side bar and touch
9. Open the side bar over a story, tap a card or the bottom of a page: it only closes. [2424, 2429]
10. Swipe right from the very edge of a card: the side bar opens, the story is not marked read. [2323]
11. Press and hold a card: the menu opens, nothing fires when you lift. [2380]
Listening
12. Play an episode, pull down the notification bar: play/pause and back/forward are there; leave the app and repeat. [2354, 2231]
13. Start read aloud while an episode plays: the episode pauses and the player switches. [2231, 2380]
14. Play audio, let another app make a short sound: CyPress carries on by itself. [2354]
15. Listen on a story: headline, then the story, not the 'In this story' links or 'Previously' first. [after 1.385]
16. Tap the mini player bar: Now playing opens; try the sleep timer and chapters. [2297, 2209]
Video
17. Play a video in a card, scroll away, tap the bar: it pops up and keeps playing; the arrow and × above it work. [2363, 2265]
18. Start a video while an episode plays, or Listen while a video plays: only one thing plays; Back from a video page leaves it in the bar. [2380]
19. On a video channel page: the search bar and 'Follow channel'. [2368]
Home screen and widgets
20. Add all four widgets (Top Story, Headlines, Ticker, The Daily) plus Continue listening: each fills, taps open the right story. [2077, 2082]
21. Top Story widget: Save and Listen buttons, bigger arrows. [2101, 2082]
Books and sharing
22. In Files, tap an .epub and choose CyPress Reader: it adds the book and opens it. [2209]
23. Share a link into CyPress from Chrome with the app fully closed: 'Read it now' appears and opens the story. [21]
Speed and look
24. Open and close the app, switch The Daily / All Stories, scroll All Stories: smooth. [2449, 2454]
25. Find in story, Listen highlighting and saved highlights still look right. [2454]
Housekeeping note: about 55 older sections are superseded (old widgets 227/710-752, old AI summary box 1257-1280/1769/2432, whole-screen cover work 1675-1931/2359, scroll rounds 906-944, location 383/396) and about 120 sections before line 1000 are older than 1.2xx: candidates to move to an archive file in one pass.
- A story that opens in CAPITALS: the opening reads as a normal sentence with a drop cap (it stayed in small capitals). A scrolled story: the position slider on the edge is there before you scroll. Breaking strip reads 'N sites · … ago'; the Daily's front section says 'stories covered by more than one site'.

## Failed-request lines in the report (branch, after 1.385; implemented, unverified on a phone)
- [ ] After a refresh where some sites show as not loading: Settings > Report a problem > "See the details that are sent" has a "failed requests:" line (reason, time taken, the site's server, how many were loading). No site names appear unless "Include the addresses of my sites" is checked.
- [ ] Send one report with the addresses box checked right after Signal Blog / Tom's Guide / Guardian fail, so the cause can be read from it.

## Tall pictures in a story (work branch, after 1.386; browser-checked only)
- [ ] Open a story with a tall (portrait) picture in the body, paged reading, Halcyon light: the thin frame hugs the picture, centered, no blank white bars at its sides. Phone and Fold.
- [ ] Same story: turning pages forward and back, the picture never jumps or changes size after it loads.
- [ ] Fold open, any story, paged reading at the default text size: the two columns are left-aligned (even word spacing, ragged right edge), not stretched edge to edge. A wide tablet in landscape still justifies.
- [ ] Fold open, first page of a story with a picture: picture, a large headline (two or more lines is fine), date, then the summary close below; the story text starts at the top of the right column. Try a very long headline: nothing spills into the right column.

## Story opening speed (work branch, after 1.386; lab-timed only)
- [ ] Fold, Wi-Fi, just after a refresh: tap a story that has no "ready" mark yet. The full text should arrive a little sooner than in 1.386 (the download now starts at the tap).
- [ ] Fold, Wi-Fi: open All Stories and wait 10 seconds without scrolling: the cards on screen get their ready mark first. Scroll far down, stop: the cards now on screen get ready next, ahead of the rest of the line.
- [ ] Scrolling and page turns feel no rougher while stories are being read ahead (three at a time now, was two).
- [ ] Fold on Wi-Fi, a few minutes after opening the app: Settings > Copy diagnostics. The Preload line should say "allowed now true", and the last line "Daily 40 of 40 ready" (or close) with "tried this session" above 0. In 1.386 it said allowed false, 16 of 40, tried 0.
- [ ] After a day of use, the "Story opening" lines should show far fewer "network" taps than "ready" ones (1.386: 37 network against 42 ready).

## Batch of 2026-11-23 from David's screenshots and recordings (work branch; browser-checked only)
- [ ] Newsprint dark, the Daily: the Today's Chapter book card uses the theme's own dark card colors (no green). In Halcyon it is still green.
- [ ] Front page line under THE FRONT PAGE reads "The biggest stories right now, reported by several of your sites."
- [ ] Phone, Newsprint dark, All Stories in the evening or morning: the top bar and the row of chips under it look like one surface, no step of color at the bar's lower edge.
- [ ] Fold, All Stories: scroll slowly past "Last hour" and back: the small pinned "Last hour" strip under the top bar fades in and out instead of snapping.
- [ ] Phone, All Stories: slide the chips row left, keep the finger down and move it down the page, let go: the row stays where you left it (it used to jump back to "For you" when the list redrew).
- [ ] Settings > theme tiles: Velvet no longer has a gold box inside its tile.

## Black & White "Broadsheet" (work branch, 2026-11-23; browser-checked only)
- [ ] Pick Black & White with the phone in light mode: off-white paper, soft black text, thin gray lines, one black rule where a section starts, headlines in the same narrow serif as other themes (not heavy bold), every corner square (chips, buttons, switches, the story page).
- [ ] Phone in dark mode (theme set to follow the phone): the theme turns true black with soft white text; pictures stay black and white.
- [ ] No gray band or haze across the top bar, morning or evening.
- [ ] Look for anything that should be round and now looks wrong square: the refresh spinner, the pull-to-refresh tree, switches in Settings, the read-progress ring on the Daily cover.
- [ ] Other themes are unchanged (corners still rounded).

## 1.388: bars glide
- [ ] All Stories on the phone: scroll down, the top bar and bottom tabs glide away over about two thirds of a second and ease to a stop; scroll up, they return the same way. No stutter while the list is moving (Fold, both screens).
- [ ] "Last hour" pinned name moves up and down together with the top bar, not ahead of or behind it.

## 1.389: section name in the top bar, lighter look
- [ ] All Stories: scroll down, the top bar stays, "Last hour" fades in under "All Stories" in brass italic; it changes at "This morning" / "Earlier" and fades away back at the top. No separate bar appears.
- [ ] Bottom tabs glide away going down and back going up (about two thirds of a second), on a phone that used to be in the lighter look.
- [ ] After updating, animations are back without changing any setting (Settings > Copy diagnostics: "lighter look false" unless Battery Saver / Data Saver / under 20%).
- [ ] Fold inner screen and larger text: the section name fits under the title and does not touch the buttons.

1.390 jump log detail: on a phone where The Daily snaps back up while scrolling (friend's Pixel 6), reproduce, then Settings > Copy diagnostics: the "Jumps: ... unexplained" entries should now end with "finger down/lifted, went N px, bars hidden/shown" (plus key or focus if any). Unverified on a phone.

After 1.390 (not yet built), bars: tap a bottom tab, then scroll The Daily: BOTH the top bar and the bottom tabs glide away (before, the tapped bar stayed). Open the menu, close it, scroll: same. All Stories: the top bar never moves, from the first scroll; the bottom tabs glide away. With a keyboard, a focused bar stays on screen. Unverified on a phone.

After 1.390 (not yet built), byline: on the Fold (two columns), open a story with a long byline (two authors): the "By ... · Today, 6:57 AM · 3-min read" line wraps inside its own column and never runs across the next column. Unverified on a phone.

After 1.390 (not yet built), byline: on the Fold (two columns), open a story with a long byline (two authors): the "By ... · Today, 6:57 AM · 3-min read" line wraps inside its own column and never runs across the next column. Unverified on a phone.

After the next build (messy-story fixes, checked only against the saved pages):
- A Guardian phone review: no 'The verdict' box quoting a repair score ('five out of 10 for repairability').
- An Ars Technica story: the lead picture shows once, no small title repeated above the text, no writer photo at the end.
- An XDA / MakeUseOf story: no leftover product card or 'Expand Collapse' at the end.
- The Daily on a phone: scrolling down, the top bar and the Daily tabs under it stay put; the bottom tabs slide away gently and fade; they come back on scrolling up.

## New-stories notice in the top bar (on branch, after 1.391; browser-checked at 360 px only)
- All Stories, scrolled down, wait for stories to arrive by themselves: title reads 'N new stories' about 3 s, then 'All Stories' returns with a dark up arrow and a red number.
- Leave it about 10 s: the number shrinks to a small red dot. More stories later: the dot swells once, no number.
- Tap the arrow: list jumps to the top with the new stories, title reads 'Back to where you were' about 3 s (two lines on a narrow phone), then a back arrow whose ring drains and leaves after about 10 s.
- Tap the back arrow: returns to the story you were at, marked with a red 'You were here' line.
- Your own refresh (button or pull): new stories at the top at once, no notice, no arrow.
- Check on the Fold (closed and open) that the extra arrow does not squeeze the title; check dark Halcyon colors; check TalkBack reads the title message and the arrow's name.
- 1.392: the note at the top of the list ('N new stories since you opened this') is gone; the arrow is the only notice. After the number calms, the arrow is a plain icon with a red dot (not a filled circle).
- After 1.392: with Halcyon's green top bar on, the section name under 'All Stories' (e.g. 'Last hour') is bronze and easy to read.
- After 1.392: Add a site icon tiles take each theme's accent color (Cypress keeps green and bronze); Slate's gray text is a touch darker.
- After 1.393: on Cypress with the green top bar, the new-stories arrow shows a green arrow inside its cream circle (it was an empty circle).
- [ ] (branch after 1.393) Refresh line under the top bar: during a refresh where sites finish one by one, the thin line stays steady and fades once ~1.2 s after the last site, no on/off pulsing (David's recording 2026-11-23, Halcyon green bar).
- [ ] (preview/extractor-rules) Reader notes: a paywalled Platformer post shows the "Subscriber preview" badge + "Open the original story" card (as STAT does); an NBC/CBS video link shows "Video — This is a video, not a written story. Open the original" and the link opens in the Custom Tab. PBS/AP "… contributed to this report" folds into "About the author" (tap to open, "move it back" works). Eater Awards story: perks paragraph gone, last photo kept.

## World Edition, first test version (preview/world-edition, not released)
Checked in a desktop browser only. On a real phone and on the Fold, check:
- The World Edition tab in the bottom bar: five tabs fit, labels are not cut, and tapping it again glides to the top.
- Cover fills the first screen; the headline is whole; the ring does not touch the date line; night and day both look right.
- Fold unfolded: cover on the left, contents on the right. Folded: one page after the other.
- Tap the edition line under the masthead: the list opens, switching works, and the choice is remembered after closing the app.
- First open on a phone set to a non-US region shows the International Edition.
- Tap a headline: it opens in the reader, the full story loads, Back returns to the same place in the edition.
- Contents rows jump to their sections; "How this edition was picked" jumps to the method page.
- With large text switched on in Android, nothing on the cover is cut.
- Offline after opening once: the edition still opens.
- The photo layer has never been seen with a real photo (the sample has none that passes). It is unverified on any device.

## World Edition, issue 27 (magazine pages + stories made ready; preview/world-edition, not released)
Tested in a desktop browser with a stand-in for the network. On a real phone, on Wi-Fi, check:
- Open the World Edition tab and wait: the line under the contents counts up ("Getting stories ready: 7 of 18") and ends at "All 18 stories are ready" or names how many are.
- After that, tap any ready story: the full text is there at once, with no gray loading bars.
- On mobile data: nothing is fetched ahead, and the line says stories load when opened.
- A story from a paywalled site keeps its subscriber-only note and is not stored.
- Tech and (US) Long read open with a photo and a credit under it; every other section opens in type, with no empty box.
- Real pull quotes appear under some section leads: each must be a real sentence from that story. Report any that reads oddly.
- Scrolling stays smooth while stories are being made ready.

## World Edition, issues 28 and 29 (pages flip; new cover; art-direction fields; preview/world-edition)
Tested with a mouse in a desktop browser only. On a real phone and Fold, check:
- Swipe left and right turns one page (phone) or one spread (Fold unfolded), and never opens the side menu or changes tab by mistake.
- The arrows at the bottom turn pages; "Page 3 of 17" keeps up.
- Contents rows jump to the right page; Back from a story returns to the same page.
- The cover: "CyPress" with "The World Edition" under it, the ring drawing in once, the headline rising in. With Reduce Motion on, nothing moves.
- Nothing on any page is cut off; a page with a very long headline scrolls inside itself.
- Rotating or unfolding mid-read keeps a sensible page.
- Photo crops: the Tech and Long read photos keep their subject in frame on phone and Fold.

## World Edition, issue 30 (preview/world-edition, not in a release)
Implemented, unverified on a phone:
- A finger swipe left/right turns the page (weSwipe). Check it does not fight the app's own swipes, and that up/down still scrolls inside a page.
- The leaf turn (weFlip, 1,280 ms) on a real phone and on the Fold unfolded (two-page spread): smooth, no flash of the wrong page, no stutter on a cold start.
- The drawn cover (no photo in the sample): check it reads well on the phone screen in both themes.
- A story opens inside the magazine and Back returns to the same page; judge "instant" on the APK over Wi-Fi, not on the web preview.
- Service worker fix: a data file (world-edition.json) is no longer answered with the app's own page when it is missing from the cache. Check the edition still opens after an update and when offline.

## World Edition takeover, issue 32 (preview/world-edition, not in a release)
Implemented, unverified on a phone:
- The edition fills the screen: no sidebar, no feed, no tab bar. Check the top status bar and the gesture area on a real phone (safe-area padding), and that "‹ Editions" and the Android back button both return to the app as it was.
- One page per screen with nothing scrolling inside it, on a phone and on the Fold folded; the spread from 600px up.
- Story pages: the body is split by measuring, so check no page is cut short or overfull on a real screen, and that the drop cap and pull quote sit right.
- Swipe between pages with the app chrome gone (no gesture conflict with the system back swipe on the left edge).

## World Edition curl + reading model, issue 33 (preview/world-edition)
Implemented, unverified on a phone:
- The curl on a real device: each turn poses 8-14 strips (by core count) with the reader's own bow. Watch for stutter on the first turn and on a cold start.
- Phone reading: a story is one page and the body scrolls; check the scroll does not fight the sideways swipe, and that the back mark still flips out.
- Spread reading: the body flows page to page; check no page is cut short or overfull on a real Fold screen.
- Safe areas with no app chrome, and the swipe near the system back-swipe edge.

## World Edition round two, issue 34 (preview/world-edition)
Implemented, unverified on a phone:
- Story bodies on real publisher pages (the cleaning was tested against a fixture, not the live sites): check the first paragraph is the story's own on Ars Technica, ZDNet, CNET, NPR.
- The ready line: hover it on a wide screen to see which stories did not come ready; on a phone, check it reaches "All 18" or disappears.
- Preview first load shows the newest build (takes effect from the publish after 2c070fb).

## World Edition round three, issue 36 (preview/world-edition)
Unverified here, needs a real network or device:
- The Al Jazeera story (DR Congo): whether it ever returns text; the 7-second limit and the "publisher did not send the text" page were tested against a fixture only.
- The Food video embed and the "By Jay Bennett13 hours ago" byline: both come from live publisher pages, fixed by rule, not seen fixed.
- Story pages are now cream paper in the night look too: check that reads right on a phone at night.

## 1.396 preview self-update (issue 42, 2026-11-25) — needs a real phone
- Implemented, unverified on a device: the preview app (`com.cypress.reader.preview`) now reads
  `/releases?per_page=30` and offers the newest `preview-*` pre-release, by the build number printed in the
  release's name; the real app still reads `releases/latest` and can never be offered a preview.
  Verified in a browser with a stubbed native layer (preview -> build 465 of the preview line; real app ->
  the stable release), and `node tests/native.js` is green.
- On the phone: install this preview APK by hand once, publish a newer preview build, open the preview app,
  and it should offer the update in-app (download, then one Install tap). Then confirm the real app does NOT
  offer it. The first in-app update can only be tested from a build that already carries this change.

## Issue 43 (b): Contents thumbnails (World Edition, preview build)
- Contents page: each section whose lead has an approved photo shows a small picture at the right of its row; leads with no photo stay text. Check at phone size and wide: no row is cut, the list still fills the page, type still legible.
- Section opener pages already lead with the lead's photo (unchanged): confirm it is large on the Fold.
- A photo that fails to load must leave the row as plain text, with no hole.

## Issue 46 — World Edition magazine audit (UNVERIFIED on a phone; checked in desktop Chromium only)
Check on the Fold first, then web, then wide:
- C1/C5: a page turn is a 200 ms slide (no 3D). No white half, no ghost, quick taps queue and land on the right page.
- C2/C3: headline and photo are there the moment the page lands (no 0.4 s photo fade, entrance 200 ms fade only).
- C4: Contents lands in the same size every time you come back to it.
- A1/A2: navy cover, thin frame, masthead the same size on every cover; red is the only colour (kicker, rules, ready line is now plain grey).
- A3/D4: Contents leads with ONE big photo row (first section whose lead photo passes); other rows have no thumbnails.
- A5/A6: story pages have "The World Edition" left and "source · date" right; a one-page story now shows its page number.
- B3-B7: kicker rule, deck in italic serif (browser slant: Literata italic is not bundled), one pull quote between two rules, drop cap (3-line `initial-letter`), captions with the credit in small caps.
- B8: headlines break onto two lines after a colon or a dash.
- D2: drawn cover is a flat navy field with one red block (no circles/gradients).
- D5/D6: "From the editor" note page; the ready line reads "18 stories · all ready to read".

## Issue 47 (World Edition magazine feel) - implemented, unverified on a Fold
- Cover: drawn globe/sun/orbit art with two annotations; "returns" must not break across lines; kicker reads "Lead story · Home".
- Contents: ten equal rows, headline clamped to two lines, thumbnail slot in every row (drawn tile when no photo), page numbers right-aligned; cover + Contents side by side on the Fold.
- Story pages: three shapes (by link hash), a picture (drawn plate when no photo), a pull quote (quoted sentence, else the strongest sentence of the text), end mark + "next story/section" link, last page not mostly blank (text steps down up to 3 times).
- Turn: 400 ms flat lift-and-settle (no rotation); check swipes in a row, Back from a story, no blank flash.
- Back: no white page after the navy back cover; odd page counts get a colophon leaf BEFORE the back cover.
- Not reproduced: the "3 of 7 / 4 of 7" repeated on two spreads of the turkey story; the stray word "caption" (guarded in the credit and body filters).

## World Edition app-side guard (issue 48 follow-up)
- Open a story whose page has no readable text (or tap a paid one before the edition has finished getting ready): the story should simply leave the edition and you land back on the cover. No "did not send the text" page, no link out, and the ready line counts one fewer. Verified in a browser with stand-in pages; check on the Fold with real publishers.

## Issue 53: World Edition opaque page swap (implemented, unverified on a real phone)
- On the Fold (884x1104) and a phone: turn forward and back through the whole edition, three rapid swipes, open and close a story, then turn. After every turn the page must be clean at once, at 1 s and at 5 s (no Nvidia over "Home, continued", no cover over Contents).
- The turn is now a plain cut: there are no page copies in the DOM at any time. Only the Fold can confirm the ghost is gone.
- Phone story page: scroll the whole story; the page number sits under the last line (end of the story), never over a line of text.
- The large lone "g" on the dark "World, continued" page: not reproducible in any render (phone, Fold, light, dark). Most likely a piece of a leftover turn copy, which no longer exists. Confirm on the Fold.

## Issue 54 (Fold, David)
- Drag a page with a finger on phone + Fold: it follows the finger, snaps to next/previous on release; flick works; rapid swipes and a stopped-mid-drag finger end cleanly; arrow keys still turn.
- No ghost of the old page 1 s / 5 s after any turn; no 3 openers on one page (Food / Long read / Back page); story pages (World story, 11 pages) all distinct, no repeated or spliced sentences, no clipped edges; no lone big "g"; every Home story ends with the end mark.

## 1.396+ (branch claude/issue-47-20261125-2336) — needs a real phone
- **Fast scroll up no longer resizes the screen** (David, 2026-11-26, APK 469): a height-only resize
  (Android's system bar animating during a fast fling) no longer runs the full reshape — cover refit,
  crop, tab indicators, transition writes and a forced layout of the whole document — on every event.
  It is coalesced to one pass 220 ms after the height settles; a width change (fold/unfold) still
  reshapes on the spot. Verified in a browser only (0 reshapes during a 12-step height burst, 1 after,
  width change immediate). ON THE PHONE: fling up as fast as possible in the Daily and in a World
  Edition story and watch for the content reflowing. If it still happens, Copy diagnostics and read the
  'Shape changes' line — it now marks height-only events as `height` and full ones as `shape`.
- **Speaker cues in broadcast clips (R17)**: open the NPR and PBS NewsHour stories on the Home page.
  Each speaker's name should be small caps in front of their words, never a bare name on its own line,
  and the drop cap should be on prose, not on a speaker's name.
- **The square / "the scroll" — CONFIRMED FIXED ON THE DEVICE** (David, build 494, 2026-11-26: "It's fixed ! The scroll").
  This was the last of the three faults that all looked like one squeezed page. Cause: pull-to-refresh moves `#grid`
  with a transform and springs it back, and a transformed element becomes the containing block for a fixed descendant,
  so the full-screen edition measured `height:100%` against a 48 px `#grid` and hit its own 420 px floor — 46% of the
  screen, for exactly as long as the spring took. Pull-to-refresh now leaves the edition alone (`.open,.wefull`).
  If it is ever seen again: swipe DOWN hard in the edition, flat on a table, and check whether `#grid` carries a
  transform while `body.wefull` is set — `tests/we_square.js` reproduces it in a browser, so it needs no phone.

## Preview build 503 (branch claude/issue-47-20261125-2336, 2026-11-26)
- **The last page of the edition on the Fold.** The credit line under the Back page story used to print on top of
  "End of the edition". Fixed in the browser (the Fold layout check went from 2 problems to 0, and both checks are
  still 0 on the hand-made edition). NOT seen on a phone: open the edition, turn to the last spread, and check the
  outlet name and the end line sit apart, at both the open and the closed size.
- **The old turn-layer rules (`.we-lyr`) were removed.** Nothing has used that class since the turn stopped
  building pages from copies, so a page turn should look exactly as it did in build 502. If a turn flickers or a
  page paints oddly, that removal is the first thing to put back.

## Preview build 504 (2026-11-26): does a new edition arrive on its own?
The test app now asks CyPress Reader's preview site for a newer edition (the real app still asks
cypressreader.com, which carries nothing until the World Edition is merged). The preview site is serving the
first machine-written edition, 26 November, while the copy inside the app is MJ's hand-made 24 November one.
- Install 504, open the magazine: it should be the **24 November** issue, exactly as before.
- Leave it on screen a few seconds (the check runs about 2.5 s after the pages are drawn), close the magazine,
  open it again: it should now be **26 November, No. 2** - nine stories, Business, Science & Health and Culture
  empty, no photographs, a type cover. Thin on purpose: a third of the feeds refuse a cloud address.
- An issue must never change under you while reading. If the magazine switches issue while it is open, that is
  a fault.
- Offline, on data saver, on a metered connection or in battery saver it must not ask at all, and the 24
  November issue keeps opening.

## Preview build 505 (2026-11-26): the test app asks on every open
The three-hour limit between checks is kept for the real app and dropped in the test app only, so the arrival
of a new edition can be tried on demand. Open the magazine, wait about five seconds, back out, open it again:
the 26 November machine-written issue should be there. It still must never change while the magazine is open,
and it is still skipped on battery saver, data saver, a metered connection and offline.

## Preview build 506 (2026-11-26): a new issue appears on opening the magazine
On 505 the new edition only appeared after the app itself was restarted (David). The edition was read once at
start-up, so coming back into the magazine never looked again. Now, whenever the magazine is opened with none
of it on screen, a newer issue already fetched is taken up and the site is asked again. Check: with a newer
edition on the preview site, open the magazine, wait a few seconds, back out to the lists, open it again - the
new issue should be there with no app restart. It must still never change while the magazine is open or a
story is being read.

## Preview build (2026-11-26, the 27-story edition with pictures)
The edition in this build was written by the pipeline from 597 outlets: 27 stories, 13 sections, 17 pictures,
ten sections opening on a photograph. Both robot checks were clean at phone and Fold width before it shipped.
- **Pictures.** Every section opener that has one should be a photograph with a credit under it. Nothing should
  show a broken picture box: a picture that fails or arrives too small is dropped, never replaced by a frame.
- **Keep this story.** At the end of a story, "Keep this story" should put it on the shelf and read "On your
  shelf" afterwards; it should be on the shelf when you leave the magazine.
- **Reading time.** Each Contents row should gain "N min" as its story is stored. Nothing should jump when the
  times appear.
- **Earlier issues.** On the method page at the back: a list of kept issues (only once a second one has
  arrived). Opening one should show that issue, and the Contents footer should then offer "Back to the latest
  issue". The last seven are kept.
- **Listen to this edition** (from build 505) still plays the issue in order.

## Preview build (2026-11-26, two editions and the sport rule)
- **The edition switcher works again.** US Edition and International Edition are both in the file; the
  international one opens on "Around the world" instead of Home. Switching should show a different running
  order, not the same magazine with a different name on it.
- **Sport.** Only things that were won, or a career ending, being banned or a record transfer. A day with no
  final should leave Sport short or empty - that is the rule working, not a fault. A death belongs on the
  Obituary page.
- **Pictures.** 20 in the US edition, ten sections opening on a photograph.

## The obituary issue (2026-11-26, third edition of the day)
- **Cover**: the FCC/SpaceX story. It should NOT be the Duran Duran death any more: a death goes to the
  Obituary page and the cover comes from the news sections only.
- **Obituary page**: Andy Taylor, with a photograph and a short note under a red "Written by a machine"
  label, naming NPR's obituary and Wikipedia beneath it. That label must always be visible - it was red on
  red on the last build and is now the page's own ink.
- **The last word**: the final page before the navy back cover, Robert Frost, in the cover's colours.
- **Sport** is empty again: nothing was won.

## After David's three screenshots (2026-11-26)
- **Contents rows**: the section name, headline, reading time and page number must each sit in their own
  column with nothing overlapping, on the phone AND open. On the phone there should be NO reading time
  visible, because the headline is hidden there too.
- **A story's picture** should fill the column on every page shape. The one that used to print it at 70%
  pushed right is the shape with a quote part-way down.
- **The cover** should be Time's photograph of Trump and Putin, full bleed, with the credit on it.
- STILL OPEN, seen in David's screenshots and reproduced in a browser: a story's opening page stops about
  69% full because the pull quote cannot fit the remaining third, so it starts the next page and leaves a
  hole on both. Not fixed in this build.

## Pagination build (2026-11-26, late)
- **A story's opening page should be full.** A paragraph now runs on across the break: the page ends
  mid-sentence and the next opens flush with the rest of it. Measured on three stand-in stories, opening
  pages went 29->53, 76->97 and 46->60 per cent full.
- **A pull quote** shrinks a step or two to stay on the page, and if it still will not fit it waits for the
  next paragraph rather than taking the rest of the page with it.
- Watch for: a continuation that repeats words already read (it should carry on, never restart), a quote so
  small it reads as body text, and any page that still ends a third empty.

## Contents rows on the folded screen (2026-11-27)
The rows could shrink below their own headlines, so on the Fold's cover screen every section label had a
headline lying across it. Both the grid track and the row itself now have a content floor.
- Open the magazine FOLDED and look at the Contents: section name, headline, reading time and page number,
  nothing touching anything else. Then open the Fold and check it again.
- The list should still fill the page evenly. If it cannot fit, the type should step down rather than the
  rows overlap.
- The layout check now walks 320x720 as well as 412 and 884, which is where this hid.

## 1.407 (build 564, 2026-11-27) — needs a real phone
- **Back out of a story in The World Edition.** Open a story, press the system back: it must land on the magazine page you were reading, and only the NEXT press leaves the magazine. The case that broke was a back press AFTER the edition re-rendered under the open story (a refresh, a fold, or a corrected issue arriving during the day) — it fired twice and dropped you in the app. Guarded by `tests/we_back.js`, which reproduces the old behaviour, but the hardware back button itself is device-only.
- **The door.** Every page inside the book should carry the same line at the top with the way back under a hairline — including the colophon, which had none. The cover keeps its floating mark instead. Check it does not crowd the contents at the folded width.
- **The quiet sentence plate at night.** Only visible once an edition carries a plate, which cannot happen yet (see HANDOFF): nothing to check on the phone until then.

## 1.414 — needs a real phone
- **The Contents page can be swiped back to the cover.** The scrolling contents list was claiming the sideways
  drag, so the page turn never happened and the cover was unreachable (David, 2026-11-27, on the phone).
  `touch-action:pan-y` on the list hands horizontal back to the pager. A harness cannot reproduce a real
  touch gesture, so this is implemented, unverified: on the phone, open the Contents and swipe right.
  Check too that the list still scrolls up and down, and that a swipe begun on a row still turns the page.

## 1.418 (2026-11-28) - needs a real phone
- [ ] Fresh install with no network: the built-in World Edition's drawings. Inside the app the page is https://localhost, so the built-in copy's drawings now resolve against the site (`NATIVE?await weUrl():page`). The harness runs as the web build and cannot take this path. Check the diagnostics line reads `first drawing https://cypressreader.com/app/we-art/...`, not `https://localhost/...`.
- [ ] After the worker deploy of 28 Nov: open the magazine, the `edition` line must show the live issue's date and rev, not the one the APK shipped with.

## 1.419 (2026-11-28) - needs a real phone
- [ ] The framed cover: the photograph sits between the nameplate and the lead, the headline is whole, nothing is cut at the foot (phone and fold).
- [ ] Reading on a section, let the magazine refresh or a story drop: you stay on that section, not the cover.
- [ ] Open the magazine with the fold shut, then unfold: cover spread and two-page contents appear and you stay on the same section. Fold again: same.

## 1.421 (2026-11-28) - needs a real phone
- [ ] The cover spread on the fold's inner screen: the photograph runs across both pages and meets cleanly at the fold; the nameplate is readable over it; the headline is whole; the edition picker still opens.
- [ ] Fold shut: the phone cover still shows the framed picture.
- [ ] Small pictures beside headlines on list pages and "Also in" lines: they load, and tapping the headline still opens the story.
- [ ] International edition (edition picker): the front section is "Around the world", there is an "America" section, and no "World" section.

## 1.422 (needs a real phone)
- [ ] The World Edition: with the magazine open, a newer copy published on the site appears within about ten minutes without closing the app (and waits until you close a story if one is open).
- [ ] The World Edition: page turns on phone and fold are smooth on the first pass through an issue (pictures are unpacked two pages ahead). Compare against 1.421's 230-260ms slow frames in diagnostics.
- [ ] A phone that kept 1.421's older copy of the day (rev 06:26) takes the later one (same date, later rev) after updating.
- [ ] The World Edition opening (1.422): on first opening an issue the cover photograph fades up out of the paper and the headline sets about a second later; it is smooth on the phone and on the fold's inner screen, plays once per issue, never holds the page longer than about 2.5 seconds, and does not play with "remove animations" switched on.
- [ ] After the opening, the first swipes through the issue are smooth (every picture is unpacked in the background, nearest pages first).

## 1.423 (needs a real phone)
- [ ] The World Edition with Android font size turned up one or two notches: on the cover "Swipe to open" sits inside the frame; on a full-picture section page the photo credit is clear of the outlet line and the page number; on the Obituary page the page number is not on top of a line of text (it is hidden if there is no room).
- [ ] Fold inner screen: the cover's right-hand page shows only cover lines that fit, with "Swipe to open" visible.
- [ ] The World Edition at night (app in a dark theme): no page is paper-white - open a story and turn through every section; text is comfortable to read; switch the app back to a light theme and the magazine's story pages are cream again.

## 1.425 (needs a real phone)
- [ ] The World Edition follows the app between day and night while it is open: leave the magazine open across the scheduled switch (or change theme and come back) and the story pages change with it.
- [ ] An issue with no cover picture shows a framed photograph from another story on its cover, with that story as the lead.
- [ ] Diagnostics (1.425): the report has a line starting "magazine pages" that says "every page fits" or names the pages that do not, and "text drawn at NNN%" matching the phone's font-size setting (about 115% on David's phone).

## 1.426 (needs a real phone)
- [ ] On mobile data (not Wi-Fi), with the magazine open, a newer issue published on the site arrives within about ten minutes; the diagnostics "edition ... rev" line changes to the newer time. With Android's Data Saver on, it does not.

## 1.427 (needs a real phone)
- [ ] Dynamic theme, phone in light mode: The World Edition's section pages and story pages are light; switch the phone to dark mode and they go dark; back to light and they return, without leaving the magazine.
- [ ] 1.427, fold: turn to the Obituary, From the archive and Long read pages right after a new issue arrives - within a few seconds each fills with the story's opening instead of staying half empty; "How this edition was picked" is readable and scrolls; opening the archive story from its own page shows no second copy of the photograph.

## 1.428 (needs a real phone)
- [ ] Diagnostics: two new lines, "refusal reasons ..." (the browser's own words for a refused download, or "none recorded") and "magazine downloads N tried, M stored ...". After opening the magazine on mobile data right after launching the app, M should reach nearly N within a minute and no section page should stay hollow.

## 1.429 (needs a real phone)
- [ ] Fold inner screen: tap a story on a left-hand section page - both halves of the screen show the story (its first two pages), with its photograph; Back or closing returns to the section page it was opened from.

## 1.431 (needs a real phone)
- [ ] The World Edition in the CyPress colors: evergreen cover with a brass rule; by day cream pages, ink type, evergreen numerals and rules, stories on warm white; at night deep green pages, cream type, brass accents. Same in every app theme. Everything readable on the phone and on the fold; type over a photograph still white.
- [ ] Open a story, swipe sideways off it: the story closes and the next swipe back shows the magazine's own page, not the story.

## 1.436 natural voice by default, Who reads, charging-time audio, download on arrival (30 Nov 2026) - implemented, UNVERIFIED on a phone
- [ ] On Wi-Fi AND charging, on a phone with 4 GB+ memory and 6+ cores, the Compact natural voice downloads by itself (Settings, Listen shows "Downloading…"), then reads; the first story says "Reading with the Natural voice. Change it in Settings, Listen." once.
- [ ] It does NOT download on mobile data, unplugged, with data saver or low power on, after "Not now" on the offer, after setting Natural voice to Off, or after Delete; it does not replace a voice chosen by hand.
- [ ] Settings, Listen: "Who reads" lists nine readers once the voice is ready; picking one changes the reader of the next story and the Voice list agrees.
- [ ] Charging-time audio: plug in, let a new issue arrive (or reopen the app with a newer one), wait a few minutes, unplug, open a story, Listen: the first paragraphs start at once. No change to how it sounds; nothing breaks if the cache is cleared. Cache stays under ~40 MB (Settings > Apps > CyPress > Storage, cache).
- [ ] Download on arrival: a new issue's stories open instantly with no connection; on mobile data it still downloads; with data saver on it does not; after two more issues the first issue's stories are gone unless saved.

## 1.443 (build 714) — needs a real phone
- **Stories a publisher refuses now get the extra routes in the background** (`weDeep`). Only a phone on a real network proves it: open the magazine, leave it a few minutes, then check whether the issue holds more stories than 1.441 did and whether the diagnostics list `go: "last"` lines with `stored, another way`. Implemented, unverified.
- **Closing a story must not bounce you out of the magazine.** Press Back out of a story repeatedly, on a poor connection, while the background download pass is still working — each Back should go one level up (story -> section page -> Contents -> out), never straight out. Guarded by `we_back_levels` on both widths, but the condition that caused it was network-dependent. Implemented, unverified.
- **Refusal reasons are now specific** (`weWhy`: subscription, sign-in preview, links-and-notices, too little text). Ask for a fresh diagnostics copy and read the mix — that decides whether anything more is worth doing on the 23-of-60 refusals.

## 1.444 (galleries) — needs a real phone
- **An "In pictures" story must show its photographs, not just the captions.** Open the day-in-pictures gallery in the magazine and in the ordinary reader. Guarded offline by `tests/body_images.js` (5 of 5 kept, 0 of 5 before), and measured on the real Citizen story (66 pictures on the page, 19 after reading it, 1 after the cleaner, 18 after the fix). Implemented, unverified on a device.
- **The magazine's own story pages are text only by design** (`weFill` rebuilds every block as a fresh paragraph), so this cannot put an uncleared picture into print. Worth re-checking on the phone that no story page suddenly carries a picture.
- **The next edition build is the real test of the gallery:** the picture-gathering pass reads a story through the same cleaner, so an "In pictures" story should now offer its pictures to the reviewer for clearance. Check the next issue's `In pictures` section actually carries `inline` pictures.

## 1.445 (a story carries its own pictures) — needs a real phone
- **A gallery should read as a gallery:** open the "In pictures" story and count the photographs. The fixture proves 12 of 12 are drawn and the grid row `carried-large-day` finds no layout problem at four widths with larger text, but only a phone shows whether twelve pictures one caption apart actually READ well.
- **Ordinary news stories can now carry their own pictures too** (Home, World, Business, Tech... — the three-section limit is gone). Watch for a related-stories rail sneaking in as if it were the article: the strip rule should stop it, and anything that slips through is a clearance question, not a layout one.
- **Nothing uncleared can appear:** every picture still needs all six marks. If a picture ever appears that should not have, that is `clear` in the edition file, not the app.

## 1.446 (the stranded credit line) — needs a real phone
- **A credit under a picture must never read as a sentence of the story.** Open a Verge story with pictures (David's recording, 1 Dec: "GIF: Disney" appeared twice as its own line). Guarded offline in `tests/body_images.js`; a phone confirms it reads right in both reading modes.
- **Watch that nothing real was swallowed:** a paragraph that merely begins "Video: ..." must still be part of the story. Guarded, but worth an eye on a real article.

## 1.446 (Back keeps its level) — what to try on the phone
- **The situation that caused it:** a fresh install (welcome panel) or the first open after an update (what's-new panel). Dismiss the panel, go into the magazine, open a story, then press Back twice. It must go story -> section page -> Contents, never straight out of the app.
- **Also worth checking the old symptom is gone:** the magazine seeming to throw you back to the cover at random while reading.

## 1.447 (the full-bleed cover) — what to try on the phone
- **Unfold and open the magazine.** The cover should be one photograph across both pages, masthead and headlines set into its foot, no empty right-hand page and no step in the darkening down the middle of the spread.
- **Folded, the cover must be exactly as it was** — the phone uses a different layout that this change never touches.
- **On a night with no cleared photograph** the cover falls back to drawn artwork, which deliberately keeps the old letterbox. Worth seeing once that it still looks right.
- Legibility over a bright picture is guarded offline (`tests/we_cover_legible.js`, in the build's gate), but a real photograph on a real screen is the only way to judge whether the scrim reads as part of the picture or as a stain on it.

## 1.451 - the magazine's page turn (2 Dec 2026)
- Native page curl (Android draws the turn from a picture of the page): SEEN BY DAVID on his Fold, unfolded two-page view, test builds 751-764 - smooth, right direction, right speed after matching the reader. Emulator (phone and tablet images, Android 16): forward, back, by tap and by finger, correct pages throughout.
- NOT SEEN on a real device: the folded single-page view going BACK (needs the second picture); a phone older than Android 8 (no fast screen copy - it falls back to drawing the web view); rotation or folding in the middle of a turn; a turn while a story is open and scrolled part-way.
- If the curl ever refuses on a device, the magazine falls back to the flat leaf for the rest of that session (WE.curlWhy says why). Watch for a turn that lands with the old page still showing for a moment.
- Tap the outer fifth of a magazine page to turn: seen at phone and fold sizes in the browser; on the device only through David's use of build 752 onward.

## 1.452 - four themes, three openings, picture drift (2 Dec 2026)
- Picture drift on big cards (All Stories and the Daily at Medium/Large, every theme): seen only in the cloud browser (the crop moves as the list scrolls). NOT SEEN on a real phone: whether it is smooth on the Fold, and whether it stays off with reduced motion, low power and the plain-scrolling switch.
- The firmer press on a card (0.975): not seen on a device; watch for cards flinching at the start of a scroll.
- Poster, quote and big-number openings on Cypress, Newsprint, Sepia Rosewood, Black & White (day and night): seen in the cloud browser at phone size only. On Cypress at night the poster block is nearly the page color.
- Two taps to change theme or remove a site with the sites list showing (Fold, unfolded): fixed and guarded in the browser (tests/side_tap.js); David to confirm on the Fold.
- Theme picker shows four, plus Your theme for a reader on Slate/Coast/Aurora/Velvet: seen in the browser.
## 1.453 - picture drift that moves (2 Dec 2026)
- Picture drift, second try: now a slightly zoomed window sliding over the picture (about 40 px of travel on a phone card) and no longer off under the plain-scrolling default. Seen moving in the cloud browser only. On the Fold: is it visible, is scrolling still smooth (measured about 10-15% more work per scroll on a slowed CPU, no extra slow frames), does it stop in battery saver and with Reduce motion.
- Pictures are cropped about 8% tighter on each side on Medium/Large cards (the price of the room to move): watch for faces cut at the edge.
- Magazine pull quote moved away from its own paragraph: checked by the layout grid; look at an interview on the phone.
- Settings > "Copy the lines you hid": copies, or says there are none. Not tried on a device.
- CONFIRMED ON THE FOLD (David, 3 Dec, build 778): 'Still smooth and picture drift looks great.' One tap on a theme also confirmed (2 Dec).

## Idea-book picks on the preview (3 Dec 2026, not built yet) - check on the Fold
- [ ] Tap a pictured card in a LONG feed: the picture should fly up into the story's lead photo and land exactly on it (before, this only happened in feeds of 40 cards or fewer). No stutter on open.
- [ ] Hold a card: it gives a little under the finger, then the menu opens with a few lines of the story under the headline.
- [ ] Switch between For you / Top stories / Quick reads: the first cards come in from the side you moved toward.
- [ ] The line that says how many stories are new now has today's date above it and a double rule each side.
- [ ] In a theme with solid color cards, a run of picture-less cards alternates bright and deep shades (Cypress already uses paper cards, so nothing changes there).
- [ ] Tap a link inside a story: a small bar says "Opens example.com" with Open; Open, or a second tap on the link, goes there.
- [ ] A story with a pull quote: the quote rises in (and its rules draw out, in themes that have rules) the first time it comes on screen.
- [ ] Change theme or day/night in Settings: the new colors spread in a circle from the finger. Watch for any lag on the big library.
- [ ] Night reading: the story page is slightly darker at the edges than the middle. Check page turns stay smooth.
- [ ] Play an episode or Listen: three small bars move over the picture in the player bar, and stop when paused.
- [ ] Magazine: section pages with no picture carry the section name as one giant pale word at the foot; the last page shows earlier issues as a shelf of small covers (tap one opens it); a PHOTO cover moves very slowly while it is on screen (not testable until an issue has a cover photo).
- [ ] (3 Dec, reworked after 'they just jiggled') Pull quote on a later page: while the page turns, the place where the quote goes is empty; when the page lands a hairline draws across and the words rise in. It happens once per quote; turning back shows it already there. Check no quote stays invisible.
- Preview, 2 Dec evening: (1) turn to a page that starts with a picture - it must not hop up after landing (Fold, 115% text). (2) Open an Ars Technica story not yet stored: the full text starts at the story's first paragraph, not two thirds in. (3) Open a story on slow data, turn the page while the gray lines show: when the full text lands you are on the page where the short version stopped.
- **Two-screens book (preview, 3 Dec) - check on the real Fold, cover screen and open:** phone text a step larger with slimmer margins and a larger first paragraph; fewer hyphens on the phone; night text a touch heavier; short headlines larger on the phone; Fold text two steps larger on wider pages (and ONE wide page if text size is turned up very far); a big picture opens the story in every theme (phone: whole first screen, headline over it, text slides up over it; Fold: tall picture fills the left page, wide one runs across both); story pictures edge to edge on the phone, portrait ones nearly full screen; tall pictures taller on the Fold; a story with 5+ pictures closes on an 'All N photos' page (tap one opens it large); tap in the bottom third of a scrolled story on the phone moves down one screen. Watch for: text jumping when a cover picture arrives late (the reason whole-screen covers were pulled 22 Nov), and page-turn speed.

## 2026-12-03 Fold reports (preview)
- [ ] Fold, story in pages view: change text size; scroll view (fold closed) keeps its own size, and the reverse.
- [ ] Fold pages: paragraphs are indented with a clear gap; the Sites tab at the left edge does not cover text.
- [ ] Fold Headlines (cards, columns and list views) and Brief: pictures are large, not thumbnails or thin strips.
- [ ] Daily cover, phone and Fold, day with three small story boxes and a no-picture cover: whole cover and Play Daily visible without scrolling.
- [ ] All Stories (For you): opens with a large cover story and big picture cards like a folder page (Tech); section headings still read normally.

## 2026-12-03 after 1.454 (preview)
- [ ] Unfold with a list open: side bar stays hidden (as set), page takes the wide layout at once.
- [ ] Set text size on the cover screen, unfold: the Fold keeps its own size; and the reverse.
- [ ] Listen to a story on the Fold with the story open: the player bar spans the full width.
- [ ] Fold, scrolled story: top picture runs edge to edge, text column unchanged.
- [ ] Story covered by several sites, in pages: only 'The story so far' shows; nothing vanishes after a page turn.

## 2026-12-04 - History honors the list / tiles switch (preview only, not in a release)
- [ ] Fold inner screen, History, tiles: an even wall of picture cards (two across with the side bar pinned), day headings across the full width, no tile stretched full width.
- [ ] Phone, History, tiles: one picture card per row; list view unchanged from 1.455.
- [ ] The switch in the History header flips between the two and the choice carries to other pages as before.

## 2026-12-04 - player bar, magazine covers, Magazines row (preview only, not in a release)
- [ ] Player bar while a story is read aloud: the picture is clear (no dark overlay), small bars move beside the site name, a ring round the picture fills as it plays and glows softly; paused = bars flat, ring still.
- [ ] Same for a podcast episode in the player bar.
- [ ] Player ring on the Fold cover screen (thumb is 40px there) and inner screen; ring not clipped at the bar's left edge.
- [ ] Magazine, last page: 'Earlier issues' shows small covers with dates; a cover whose picture fails to load shows the number on green.
- [ ] Open an earlier issue: strip at the top of every page 'No. N - date' + 'Latest issue'; the button returns to the newest issue's cover. Check the strip under the status bar (no doubled gap, nothing hidden).
- [ ] In an earlier issue, last page: row is 'Other issues' with the newest first, ringed, marked Latest.
- [ ] Books page: Magazines row above the books (and above 'Your bookshelf is empty'); row slides sideways; tapping a cover opens that issue; tapping Latest opens the newest.
- [ ] Player bar: jump-forward button (mirror of Back, same number of seconds; 30 for a podcast) on the Fold inner screen; on the cover screen Back and Forward both show when one story or an episode is playing, and give way to Previous / Next when several stories are queued.

## 2026-12-04 - first-screen clean-up (branch preview only, not released)
- [ ] Daily, fresh install: the "four views" tip is a card under the cover, not over the Play Daily button; Dismiss removes it and it does not come back.
- [ ] All Stories on the phone / Fold cover screen: one slim line (date, count, Sections), "All Stories" shows in the top bar from the start; opened Fold still has the big heading.
- [ ] A site's page: stories first, "Readers of this also follow" after the sixth story; with fewer than six stories it sits after the last one.

## 2026-12-04 - one name-plate, option A (branch preview only, not released)
- [ ] Daily cover: "CyPress" in the magazine's lettering with "The Daily" under it; nothing overlaps it at the largest text size or on the Fold cover screen; Play Daily still visible without scrolling.
- [ ] Headlines, Brief, a site's page: name in the same lettering, one small line under, no double rules.
- [ ] Try two other themes (one dark): the names still read well; Slate, Velvet and Newsprint keep their own Daily name.

## 2026-12-04 - three front doors (branch preview only, not released)
- [ ] The Daily shows two tabs: Today and This week. This week opens the old Weekly page.
- [ ] Under the Daily cover, "10-minute version" opens Brief; Listen and Start reading work; tapping Today returns.
- [ ] All Stories > Top stories shows the moving Latest strip and the overnight numbers; tapping a strip headline opens that story.
- [ ] A phone that was last left on Headlines (before updating) opens on Top stories, not a blank page. The Settings link and any home-screen shortcut to Headlines land there too.

## Layout button and tip text (branch preview only, 4 Dec)
Implemented, checked in a desktop browser at phone and Fold sizes; unverified on a real phone.
- Scroll well down All Stories (For you and Top stories), a site, Saved and History. Tap the Cards / Columns / List button (behind the three dots on a phone). The story you were looking at should stay in roughly the same spot each time, not jump elsewhere or to the top.
- Tap it several times quickly: the look should step Cards, Columns, List in order on All Stories and sites, Cards and List on Saved and History, and the icon should always match the look you are in.
- The button should NOT appear on This week, the 10-minute version, Stats, Books, or an empty page.
- Fresh install: the tip under the Daily cover should talk about two pages (Today, This week) and the 10-minute version, not four views.
- Phone font size at its largest on a small phone: the top bar should read 'All Stories' in full in the Cypress and Velvet themes.

## Cover photo and issue-first downloading (branch only, 4 Dec, not yet in a preview build)
Implemented, checked in a desktop browser with stand-in sites; unverified on a real phone.
- The Daily cover should always show a photo when any story in the issue has one. A blocked or slow cover photo should hand the cover to the next story within a few seconds, not leave a drawn cover.
- On mobile data (Wi-Fi off), open The Daily, wait a minute, then switch to airplane mode: every story in the issue should open with its text and pictures.
- With the phone's Data Saver or Battery Saver on, the issue should NOT download on mobile data.
- Watch mobile data use for one issue (Android Settings, app data usage) so we know the real cost.
- A small tick appears in the top-left corner of the Daily cover once the whole issue (stories and pictures) is on the phone; tapping it says 'Ready offline'. No tick means it is still arriving. Check it does not sit on the 'CyPress' name in any theme.
- At 5 AM / 5 PM, with the app open or reopened just after: the previous issue should stay up for a short while (three minutes at most) and then be replaced by the complete new one, while you are at the top of The Daily. It should never change under your finger or while a story is open.
- A story from a site that blocks downloads or sits behind a subscriber wall should not be in The Daily at all (it stays in All Stories). Check that the issue is not thinned out wrongly: on a bad connection (hotel sign-in page) nothing should be dropped.
- Settings, Offline: the 'Today's issue' line should give the number of stories and pictures and the size in MB. Note the real size here.
- While reading an issue story, turn to the next one: its pictures should already be showing, not fading in.

## The player (branch only, 4 Dec)
Implemented, checked in a desktop browser; unverified on a real phone.
- Start a listen, tap the small player: the full player should fill the screen, colored from the story's photo, and the small picture should travel up to its place as the sheet rises. Check it is smooth on the Fold's cover screen.
- Drag the picture or the 'Now playing' line down: the player should follow the finger and close.
- On the small player: swipe left for the next story and right for the previous one (only when the listen has several stories); swipe down to stop and put it away. A plain tap should still open the full player.
- Lock screen and notification shade while listening: note what shows (photo, headline, site, play / pause / skip) so we know what is missing.

## Smoothness (branch only, 4 Dec)
Implemented, checked in a desktop browser with simulated touches; unverified on a real phone.
- Switch between The Daily, All Stories and Saved with the bottom bar: each should come back at once, exactly as you left it and at the same spot (also after scrolling down). After about ten minutes away, or when new stories arrive, it is built fresh.
- Side menu: drag from just inside the left edge. The menu should slide WITH the finger; let go under about a third of the way and it slides back, past that it opens. Dragging an open menu left closes it the same way. Check that an ordinary scroll near the edge does not move it.
- With 'Swipe down to close a story' on: pull a story down from its top. It should follow the finger with the page you came from showing above it; a short pull springs back, a long one closes. In Scroll mode it must only start when the story is at its top. Check it never fights page turns.
- Photos that have not arrived wait as a block of the photo's own color (or the site's), never an empty gap: look at the big top story on All Stories in both Cards and List on a slow connection.
- Buttons: every button should dim slightly the instant it is touched (cards and chips already pressed in).
- Start the app cold with an issue on the phone: the cover should appear WITH its photo, no slow fade-in. Note what you actually see first.
- Not built: Android's peek-behind back gesture inside the app. It needs changes in the Android part of the app and the Fold to test on.

## One feel + extras (branch only, 4 Dec, rounds 4 and 5) — implemented, unverified on the phone
- Opening a story from a card, a World Edition story, or the Daily cover: the picture should travel from where it was into the story. Closing: it should travel back to the card (or the cover).
- In a story on the phone: the top bar fades away from page 2 on (and when scrolling down in scroll mode); a tap in the middle brings it back. Save is now under More on phones.
- The end of every story shows the small CyPress mark.
- Small buttons ("Mark read", "Go", section buttons) are all the same height and pill shape.
- Halcyon day and night: the title in the top bar uses the magazine's headline type.
- Bottom bar floats clear of the screen edges as one rounded piece. Start Play Daily or a podcast: the player should dock just above it in the same shape; scroll down and both slide away together, the player resting at the bottom. Check at the largest text size: labels wrap to two lines rather than cut off. Check with gesture navigation AND three-button navigation that nothing sits under the system bar.
- Press and hold a story: the menu now shows the story's picture at the top.
- "The Morning/Evening Edition is ready" notice: should now carry the cover photo (large when expanded). NOT compiled or run anywhere but the build; with Data Saver on it should stay text only.
- Not built, need the phone/Fold in hand: peek-behind on the back gesture (e8), drawing behind the system bars (f2), widgets redrawing live (f4).
- LIST REDESIGN TRIAL (c3, in the preview only; David is judging it on the phone): All Stories in List view, and any one site's stories. No boxes, a thin line between stories, a number down the left, site name in small capitals above the headline, magazine headline type, square pictures, a thick rule on group headings. Check Halcyon day/night, another theme, large text. Cards and Columns views should look as before.
- Press-and-hold menu (5 Dec, after David's 'list is a bit long'): Save / Read / Share / Up Next are now a row of four buttons under the summary; five rows remain below. Check with a screen reader that each button says its full name ("Add to Up Next").
- Lists: David said keep the look (5 Dec). The stray square on picture-less stories is gone.
- Columns view (5 Dec, David picked it from the before/after page): shorter title block with one rule, section names as small capitals, square pictures, summaries stop at two lines, and on tablet/Fold the first story is a wide lead (picture left, big headline right). On the phone the lead is just a larger headline. Developing chips: "Jensen" + "Huang" + "Huang's" should now be one "Jensen Huang" chip; tap it and check the results make sense.
- Reading-time labels now use your own measured pace once the app has learned it (was a fixed average).
- Search inside one site (5 Dec): open a site from the side menu, tap search: the first choice is "In (site name)" and is selected; "All" searches everywhere. Starting a search from All Stories shows no such choice.
- Up Next heading in the full player shows the count and total reading time ("3 stories · 6 min").

## Polish picks, round A (5 Dec 2026) - check on the phone
- Tapped page turn (paper) now takes about 0.6 s instead of 1.3 s, in a story and in The World Edition. Does it still look like paper, and does a slow drag still feel right when let go?
- Battery saver or data saver on, page turn set to Slide or Fade: the page should change at once, no lurch.
- A slow story shows just "Loading the full story…" with the thin line; "Read it on the site" still appears after ten seconds.
- Top Story widget: after opening the app and letting pictures arrive, do more than one of the five stories carry a photo? (Two fixes: the widget is told again once pictures are found; and a phone that refuses a big update now loses photos one page at a time from the end, not all but the first.)
- Daily cover with no photo on a landscape tablet: the quote shows under the headline, no empty band.
- Daily on the phone: the row under the cover is two lines (label + More, then the three buttons); More opens under the buttons.

## Polish picks, round B part 1 (5 Dec 2026) - check on the phone and the Fold
- Audio player: closing (X, back, tap outside, pull down) slides the sheet down, the picture shrinks back into the small bar and the dimming fades. Pulling down: the dimming lightens with the finger.
- Fold open / tablet: the player now rises from the bottom with the picture travelling up from the small bar, and leaves the same way. Pulling its header down no longer makes it jump off-centre.
- Going to another section: the new page fades up (150 ms).
- Settings on the phone: a page slides in from the right, the list comes back from the left; closing Settings fades it out.
- Fold: no strip of page color between the Today / This week tabs and the cover.
- Daily cover: no slogan line under the headline any more. Saved in the side menu has no number.
- Share page (cypressreader.com/s) opened on an iPhone or a computer: no install steps, button reads "See CyPress Reader".

## Polish picks, round B part 2 + C (5 Dec 2026) - check on the phone and the Fold
- Scrolling a list on the phone: the bottom tabs (and the title bar where it hides) move with the finger like a browser's address bar, and finish the way the finger was last going. A small scroll back up brings them in.
- Scrolled story, pulling past the end: the page rides up with the finger and thins; letting go early springs back, pulling far enough opens the next story.
- Fold side by side: tapping another story fades the whole right-hand pane up together; the picture flies to the photo in the right pane.
- Opening a story: the photo's place holds its color, then the photo fades in. No jump of the headline or text.
- Slow story: when the full text arrives it eases in; in a scrolled story the paragraph being read stays put.
- NOT built: the sideways swipe to the next story on the last page still slides after the swipe (it does not follow the finger yet).

## Polish picks, round D so far (5 Dec 2026)
- The Well with four pictures on an upright tablet / open Fold: an even two-by-two grid, no short-and-tall mix.
- Two-page story openings on the Fold still look the same (the styles of the never-shown whole-screen cover were deleted; nothing visible should change).
- Initials in story text (NASA, FBI): full-size capitals with a little space between the letters, no small capitals (David's pick, 5 Dec).

## Polish picks, last batch (5 Dec 2026) - check on the phone and the Fold
- Last page of a story, swipe sideways: the page follows the finger and thins; a full swipe opens the next story, a short one springs back. Same on the first page going back.
- This week tab still shows The Weekly as before (the retired Headlines edition was deleted from the code it shared).
- Fold, two-page stories: page turns, the first turn of a story with a big picture, and tapping the picture all behave as before (the script of the never-shown whole-screen cover was removed from the page-turn code).

## Daily scroll stutter (5 Dec, after 1.457)
- [ ] Fold inner screen, Daily, Today: fling down and back up - no stutter. (The picture drift on cards is removed; it re-laid-out every card picture on every scroll frame.)
- [ ] Same on the cover screen and with larger text.

## Smoothness sweep (5 Dec, after 1.457) - needs the phone
- [ ] Daily and All Stories on the Fold inner screen and the cover screen: fling down and up, no stutter. Big card pictures still drift a little inside their frames and never show an edge.
- [ ] Pictures still loading show a flat color tile (no blur), then the picture.
- [ ] Side menu: pick a folder or a site - the menu closes at once, then the list appears.
- [ ] Sideways drag past the last page of a story, then slide the finger down: the page returns to its place, not shifted or faded.
- [ ] Pull up for the next story, then let a system gesture take over (swipe from the edge): the page settles back.
- [ ] Open Settings, close, open again: the screen behind still dims.
- [ ] Change a setting, save a story, mark read, then swipe the app away at once and reopen: the change is kept (saving now waits a quarter second and flushes when the app is hidden).
- [ ] Launch with stored stories: no freeze about a second in; fresh stories appear from about three seconds.
- [ ] Home screen widget still updates after leaving the app.
- [ ] Long feature story in scroll mode: the small header under the bar appears after scrolling and the scroll is smooth.

## Daily cover stutter, second pass (5 Dec, after 1.458) - needs the phone
- David's recording on 1.458 (Fold inner screen): frames dropped in the last ~200 ms of a fling back up, exactly as the cover came into view (frame gaps of 25-49 ms where 8 ms is normal).
- Cause found in the test browser: the cover picture had a layer of its own, so its color treatment and the two blend sheets over it were six full-size layers re-mixed every frame. Now it is painted once into the page (0 extra layers). Looks identical in a before/after picture.
- CHECK ON THE FOLD: fling the Daily down and back up to the cover several times - no hitch as the cover arrives; cover picture, gold frame and name-plate look the same as before; no ghost/duplicate text on the cover.

## Picture movement on every card (5 Dec, after 1.458) - needs the phone
- Every card picture now sits in its own window and slides a little inside it as the card crosses the screen (all card kinds except the list, Columns view and the Daily's small queue cards). Off with reduced motion / low power.
- CHECK ON THE FOLD AND A PHONE: (1) scroll the Daily and All Stories slowly and with flings - pictures drift, scroll stays smooth, no hitch when many picture cards are on screen; (2) pictures keep their rounded corners and never spill over the headline; (3) a picture that fails to load still drops the card to its no-picture look; (4) opening a story from a card: the picture-to-story transition still lines up (the picture is 16% larger than its window now); (5) night, text 115%, tablet width: card pictures are the same size and place as before.
- If it hitches: say which cards were on screen (headline on the picture, or picture above the headline).
- Columns view (5 Dec): each section's top story picture now drifts too; the small square thumbnails do not (too small to show it). On a wide screen the very first story's picture holds still on purpose. CHECK: Columns on the Fold and a phone - top pictures drift, same size and place as before, first story looks unchanged.

## 6 Dec 2026 - review leftovers (not yet in a build)
- Tap outside a pop-up (a confirmation box, Add a site on the Fold) closes it; a tap inside does not; dragging a text selection out of a box does not.
- Fold, two panes, Android font size 115% and 130%: the title reads "The Daily" in full; the Play Daily bar shows "N left · N min" in full with the arrow and the button.
- Brief page: Today is marked, and tapping Today returns to the cover.

## Preview build #887 (6 Dec 2026) - on the Fold, inner screen
- [ ] World Edition: turn the cover forward 5+ times (tap the edge and by finger). The back of the lifting page shows Contents, never the cover again; the page under it is the new right-hand page; after landing the new spread is on screen without a touch.
- [ ] All Stories: scroll in the first minute after opening while sites are still arriving - fewer freezes than 1.462? (redraws are now spaced 3.5 s / 6 s apart)
- [ ] World Edition section lead of a running story: 'The story so far - written by a machine' block reads well, label readable on a picture page.

## 1.465 (build #899) - check on the Fold
- Open the Daily on a cold start and leave it for a minute while sites arrive: the cover, pictures and text should not flash, blink or move.
- "Translated" under a headline should stay put, not appear and disappear.
- Short English headlines (for example from a cooking site) should not be marked translated.

## On-screen hold (branch claude/handoff-continuation-acfcym, 6 Dec 2026, not shipped)
- Daily open at the top while sites are still answering: the cover, the line under it and whatever else is on screen must not change at all. Sections further down may.
- Scroll down a few screens, stop for ~5 seconds, scroll back up: the top is now up to date, and the page did not jump when it caught up.
- Put the app away while the top is stale and come back: it is up to date on return, with no visible redraw.
- A held card (old headline still showing) opens its own story when tapped.
- When a new edition arrives while the old cover is on screen: note how odd old-cover-over-new-sections looks before scrolling.
- All Stories (same branch): open at the top while sites answer - nothing on screen may change; scroll away, pause, come back - it is up to date. Cards must not re-deal into different shapes on a refresh any more.
- Far down the Daily or All Stories, cause a redraw (mark a section read, change text size): the story you were looking at stays where it was.
- Find-in-story highlight, saved highlights, read-aloud highlight and text selection still show their colors (their fallback rules moved).

## 1.467 (prepared 6 Dec 2026, from the nightly check-up's first findings) - on the Fold
- Search for a word: in each result card the thin line above '1 min - 2-min read' has a gap between it and the headline.
- Unfolded, open a story, then tap Search in the list column: the search box and its close button stay inside the bar.
- Daily cover, text size normal and one step larger: the headline's last line shows whole letters (g, p, y).
- (1.467) Small or folded screen: open a story whose text starts with a tall (portrait) picture - page 1 shows the picture under the headline, not an empty page.

## 1.468 (prepared 6 Dec 2026) - the player's skip times, on the Fold
- Play a podcast, open the player: the third button under the controls shows two times ('15 s · 30 s') and a back-and-forward icon. Tap it: a Back row and a Forward row. Pick Back 10 s and Forward 1 min, tap Done: the two round skip buttons show 10 and 60 and jump that far.
- The mini player's skip buttons and the lock-screen / notification skip buttons jump the same distances (the notification's icons are fixed drawings; only the distance changes).
- The same with read-aloud (Play Daily). Note: read-aloud's forward jump is now 30 s by default (it was 15).

## 1.469 (6 Dec 2026) - comics, podcasts and cleaner stories
- [ ] Open a comic (xkcd or any comic site you follow): the strip and its caption show with NO "Partial story" note.
- [ ] Open a podcast episode: its notes show with no "Partial story" note; play still works.
- [ ] An ordinary news story that really fails to load still says "Partial story" with "Open on site".
- [ ] A story on The Onion or MacRumors: no "Get The Onion Newsletter" heading, no "By subscribing..." line, no stray "Privacy Policy" link in the text.
- [ ] (1.469, after the first World Edition built with the desk's finishing choices) The Daily still shows One Good Thing and The Number as before; nothing missing or doubled. In the World Edition, sections read in a sensible order and the lead of each section is unchanged.
- [ ] (1.469) A podcast episode whose notes list times (many interview shows do): a "Chapters" list appears under the player; tapping one jumps there.
- [ ] (1.469) All Stories: a big story you get from two sites shows once, with "1 other site covers this", even when the headlines differ (needs a World Edition built after this version).

## 1.470 (7 Dec 2026)
- Add a site: type "gpu" - TechSpot should appear (first try may need a second keystroke while the word list loads). Offline: search still works with the old words.
- World Edition (first issue made after 6 Dec evening): "The week in review" page before "How this edition was picked". Tap a story from an earlier day: it opens in the edition's reader; its end leaf leads on to the next one.
- World Edition pictures: a subject at the edge of a photo (a speaker at the far left) should no longer be cut off - only if the picture reviewer gave a crop point.
- 1.470 World Edition contents page: "Listen to the briefing" (only when the issue carries one). Says "Welcome to CyPress Reader", then each top story and its outlet, then a sign-off. Tap again: stops at once. Needs a real phone for the voice.
- 1.470 Add a site > Starter packs: 43 packs now; add one of the new ones (e.g. Space) and confirm every site in it loads.

## 1.470 additions (6 Dec 2026, evening) - check on a phone
- World Edition story: "Explain" appears in the top bar only when the issue carries key numbers/terms for that story (first issue made after this build); the box opens, reads well, Done closes it. On a narrow phone the back label wraps to two lines with four buttons - is that acceptable?
- Add a site > "Teach CyPress...": first tap shows the three steps (Start / Not now); later taps go straight to the address box with "How this works" folded under it.
- Add a site with an address that has no stories: the message now mentions Teach CyPress.
- Info boxes with only one answer (for example "Found the page, but no stories") no longer show a Cancel button beside OK.

## 1.470 smoothness sweep (6 Dec 2026, night) - Fold and phone
- Scroll The Daily down and back up after the first pause: do cards still catch as they come back? (lab, slowed Fold: 29-31 slow frames in 150 -> 3-5)
- The very first swipe in the first 2-3 seconds after opening: expected about as before; say if it is worse.
- Fling to the bottom of the Daily and of All Stories fast: any card with an empty picture? (pictures now load as you approach, they used to all load at launch)
- Daily cover: its top line should still fade as it scrolls away (now done by the browser itself on the phone).
- Open a story from a card with a picture: the picture should glide into place without freezing; say if it looks stretched or jumps at the end.
- Opening screen: clears after about half a second when ready (was at least one second).
- With Reduce motion on: a tap on a story shows the reader at once.

## Magazine with Battery Saver on (fix after 1.470, not built yet)
- Turn on Battery Saver (or Data Saver), open World Edition: the Contents keeps its full story count and says "N ready, the rest load as you open them". Nothing disappears after a few seconds.
- Open a story that was not ready: it loads and reads normally.
- Turn Battery Saver off, reopen the magazine: the count climbs to "all ready to read".
- Battery under 20%, unplugged, Battery Saver OFF: the magazine and the Daily prepare all their stories as normal. With the phone's Battery Saver ON they hold back, and the magazine says so.

## Settings pages in cards (branch preview, 7 Dec 2026, 12:31 AM Pacific) - check on a phone
- Open Settings, then each page: settings sit in soft cards, group names are plain words, no row of page buttons under the title.
- A switch that is off shows an outlined track (it should not look grayed out); on is solid.
- A list choice (Order of stories, Refresh automatically...) shows its value on the row; tapping opens the phone's own list. Check the list opens and the new value shows.
- Tap More options: it opens as its own page titled 'More options'; the phone's Back button and the arrow both return to the page you were on, at the same scroll place.
- Search settings for something that lives in More options (for example 'limit per site'): it should open that page and flash the row.
- On the unfolded Fold: More options unfolds in place under the page (no separate page).
- Large text (Android font size 130%): pill rows wrap instead of running off the card.

## Welcome steps, calmer (branch preview, 7 Dec 2026, 7:02 AM Pacific) - check on a phone
- See them again: Settings > About CyPress > Redo setup (or a fresh install for the very first screen).
- First screen: one wide Get started button; 'Skip and start with popular sites' under it still gives a working front page; 'Coming from another phone?' still opens the file picker.
- 'Pick a place to start': tapping a set goes straight to its sites. 'Build my own' shows the topics; picking one brings back Start reading / Choose sites.
- 'Choose your sites': ticks are all one color; tapping a row adds and removes it; the count changes.
- Last screen: three tips; the reading tip says scroll on a phone and swipe on a full tablet.
- Large text (130%): the two buttons beside Back on the topics step still wrap onto two lines (older, not fixed).

## Scroll stutter on the Fold (branch preview, 7 Dec 2026, 7:39 AM Pacific) - check on the Fold
- David's two recordings of 1.471 (Daily and All Stories, night Cypress): many 25-50 ms freezes during fast swipes, with empty picture boxes on cards coming in.
- Change: the first forty card pictures are fetched with the page. Try: open the app on Wi-Fi, wait about five seconds on the cover, then swipe fast down the Daily and back. Fewer hitches and no empty picture boxes in the first screens?
- All Stories past the first forty cards is unchanged; say if the stutter is mostly there.

## Pictures fetched forty ahead (7 Dec 2026, preview 94cf37c) - needs the Fold
- [ ] All Stories and one section, fast swipes deep into a long list: pictures are already there, no empty boxes arriving mid-swipe.
- [ ] Same with the phone's Data Saver on: nothing extra is fetched (pictures arrive as before).

## 7 Dec 2026 - on the preview (branch claude/handoff-continuation-hbuvxo), not built
- Fold, two-page reader, the Vox story 'Should you avoid investing in AI' (or any story): turn pages forward and back - the page should land already in its final arrangement, no jump a moment later, no 'See More:' at the foot of a column.
- Daily, scroll down: the round back-to-top button leaves with the bottom tabs and comes back with them on the first scroll up.
- Coast theme: cover headline's two lines no longer touch; Search with a text-only first result shows a white big letter on the teal box.
- Settings > Look on the Fold at larger text: the small cover in the preview shows its headline whole.

## 7 Dec 2026 - 1.473, on the phone
- [ ] Page-turn reader, phone and Fold: the small line under the page (site, title, "3 OF 13") is visible and not cut off; the page above it does not look cramped.
- [ ] Page-turn reader, Fold open: a tall portrait picture stays in its column; no column with only two lines of text.
- [ ] Open a story in pages, switch to scrolling (reader settings): "Keep reading" sits under the story, nothing off to the right.
- [ ] All Stories, Latest and Top: scroll a long way; never three stories in a row from one site.

## 7 Dec 2026, evening - check-up fixes (branch claude/handoff-continuation-rvakdu), not built
- [ ] Daily cover at larger text on a small phone: "40 left" and the time on two lines with no dot hanging at the end of the first; at normal text the dot is there between them.
- [ ] Daily cover on the Fold and on a small phone: the player bar and Play Daily sit inside the gold frame with a little room below.
- [ ] Search on the unfolded Fold: while searching, only the menu, the box and the magnifier show; the box is wide.
- [ ] Search results: on the second text-only card the big letter is faint behind the headline.
- [ ] Daily, lower down: on text-only rows the time / read-length line starts under the headline.
- [ ] Black & White (and High Contrast): the dot beside DEVELOPING has no pale box around it.

## 7 Dec 2026, 3:40 PM - blank space before headings in pages (branch, after 1.474, not built)
- [ ] Fold, pages, the XDA story 'I gave five AI coding tools the same codebase': no column ends 5+ lines early before a heading; the picture or pull quote under a heading may now sit one paragraph lower.

## 8 Dec - David's four findings (on the branch, not built)
- [ ] All Stories opens with a story that has a picture (not the Nature color bar) whenever any story has one.
- [ ] Valley News crash story: no avocado banner between the AI summary and the text.
- [ ] Reading for 10+ minutes, switch out of the app for a few seconds and back: no refresh (progress bar stays away). Away 3+ minutes: it refreshes.
- [ ] Wi-Fi blip / waking the phone: no refresh unless the connection was really down 30 s or more.
- [ ] Night theme, All Stories on the Fold: fast flings no longer show empty green screens (list pictures lost their night filter; story pages keep it). Pictures in the list may look a touch brighter at night.

## 8 Dec 2026 - 1.476: Shorts keep their bar
- [ ] Videos page, Fold and phone: play a Short in the Shorts row, scroll away - the bar at the bottom shows its title and pause, not a lone ×.
- [ ] Tap that bar: the Short pops up as an upright floating player; ▾ tucks it back, × closes it.
- [ ] Scroll back to the Short: it returns to its tile and keeps playing.
- [ ] (after 1.476, branch) Tap a Short in the Shorts row: it opens in the big screen at the top, standing upright and nearly screen-tall; its title sits under it. Tap an Up next video afterwards: the big screen goes back to widescreen.
- [ ] (after 1.476, branch) Scroll down All Stories, tap Search, type a word: the results start at the top with All / Unread / Saved fully visible under the search box (Fold and phone).
- [ ] (after 1.476, branch) Add a site: type `@Gargron@mastodon.social`, then paste `https://mastodon.social/tags/photography`, then type a Bluesky name like `bsky.app`-style `someone.bsky.social` - each adds and shows posts. Type `r/news`: a clear message says Reddit stopped sharing posts with reader apps in November 2026, and nothing is added. The hint under the box mentions Mastodon and Bluesky.

- 8 Dec 2026, David on 1.477: Short opens big - VERIFIED. r/news shows the Reddit note - VERIFIED. Mastodon/Bluesky follow not tried (no accounts; none needed - any public name works). Search starting at the top: not reported yet.

## After 1.478 (branch claude/handoff-continuation-w7ukjv, not built yet)
- [ ] Bluesky post opens with its text (and pictures), no butterfly logo; Site view opens the browser.
- [ ] Mastodon post (@Gargron@mastodon.social) opens with its text; Site view opens the browser.
- [ ] Adding a Bluesky or Mastodon account shows no 'couldn't load the full articles' heads-up.
- [ ] Black & White day: no black slab cards in All Stories / Search; Fold side by side at large text: 'All Stories' on one line.

## After 1.480 (unverified - Reuters / AP person check, 9 Dec 2026)
- [ ] Open a Reuters story (Reuters feed). Either it opens in reader view after a short wait, or a white screen appears saying "This site wants to check that you're a person" with the site's check under it. Pass the check: the screen should close by itself and the story open in CyPress's reader.
- [ ] Same with an AP story (Cloudflare "Just a moment").
- [ ] Press Cancel on that screen: it closes and the usual "isn't loading right now" message shows; the app is not stuck.
- [ ] Open a second Reuters story right after passing: it should open without asking again.
- [ ] Leave the app on the home screen while feeds refresh: no check screen ever pops up on its own.

## Magazine: publisher's own copy, no outside reading service (9 Dec 2026, branch claude/handoff-continuation-w7ukjv) - implemented, unverified on a phone
- Open a Hill story in the magazine (or any site that stopped at 'Continue at'). Expect: the opening + card at once, then within ~12 s the whole story replaces it if The Hill's own mobile page or WordPress feed answers. If not, the card stays.
- A painting's one-line caption shows only inside an opened story, not on the cover or the pages you swipe through.
- VERIFIED on David's phone, 9 Dec 2026 (1.482): The Hill fills in inside the magazine; AP News and Reuters work.
- CORRECTION 9 Dec 2026: the 'Hill worked' report above was in the MAIN app. In the magazine (1.482) the Hill TikTok story still stopped at two paragraphs + 'Continue at The Hill'. Cause not seen (The Hill blocks the cloud). Next build: a story arriving with 350+ words prints whole even if it 'looks like a preview'; a short one always gets the publisher's own copies (except PAYRE sites); and Settings > Sites & backup > Copy support info now has a 'Magazine stories opened' line (words, route, which preview/paywall signals fired, what each own copy said). After installing: open the Hill story in the magazine, then Copy support info and paste it.

## Daily tab bar fade + check-up spacing (branch claude/handoff-continuation-w7ukjv, 10 Dec 2026) - implemented, unverified on a phone
- Daily, scroll down until Today / This week docks: stories slide under a short fade, no sliced line of letters right under the bar. At the very top the cover picture must NOT be washed by the fade.
- Needs a recent Android System WebView (Chrome 133+); on older ones there is simply no fade.
- High Contrast: Daily cards without a picture have equal space left and right; Settings groups are boxed.
- Unfolded Fold: the Daily's top headline fits its column (about 3 lines), no letter tops peeking under it.

## CURRENT PHONE CHECKLIST for 1.484 (11 Dec 2026)
The short list to run on a phone today. It was drawn from the unticked items above: the last ten days, plus the older checks that only a real phone can show and that no later section settled. About 700 older unticked items were judged stale or superseded and left out. They are still above, unchanged. The numbers in brackets are this file's line numbers.

### The Daily
- [ ] Scroll the Daily down until the Today / This week tabs dock. Stories should slide under a short fade, with no sliced line of letters under the bar. At the very top, the cover photo must not look washed. [3257]
- [ ] On the unfolded Fold, the Daily's top headline fits its column (about 3 lines), with no letter tops peeking under it. [3260]
- [ ] In High Contrast, Daily cards without a picture have equal space left and right, and Settings groups are boxed. [3259]
- [ ] With large text (Android font size up a notch or two), the Daily cover's "40 left" and the time sit on two lines. The Play Daily bar sits inside the gold frame with room below it. [3210, 3211]
- [ ] Open the Daily cold and leave it for a minute while sites arrive. The cover, pictures and text should not flash or move. [3109]
- [ ] Fling the Daily and All Stories fast, down and back up, on both the Fold and the phone. There should be no hitch and no empty picture boxes. [3072, 3159, 3194]
- [ ] Switch between Daily, All Stories and Saved from the bottom bar. Each comes back at once, at the same spot. [3010]
- [ ] Open All Stories. It opens with a story that has a picture, and never shows three stories in a row from one site. [3221, 3207]
- [ ] (New on the branch, not yet built) All Stories: the date line has breathing room under the filter chips. A story with no picture shows its site's color softened toward the theme.

### Reading a story
- [ ] Open a story in pages. The small line under the page ("3 OF 13") is fully visible. A tall picture stays in its column, and no column holds only two lines. [3204, 3205]
- [ ] Switch a story from pages to scrolling. "Keep reading" sits under the story, with nothing off to the right. [3206]
- [ ] On the Fold in pages view, turn pages forward and back. Each page lands in its final arrangement with no later jump, and no column ends 5 or more lines early before a heading. [3198, 3218]
- [ ] Swipe sideways past the last page. The page follows your finger and thins. A full swipe opens the next story; a short one springs back. [3067]
- [ ] Open a Reuters story. It either opens in reader view or shows a "check you're a person" screen, which closes itself once you pass it. Cancel closes it with the usual "isn't loading" message. Try an AP story the same way. A second Reuters story should then open without asking again. [3244-3247]
- [ ] Open a Bluesky post and a Mastodon post. Each shows its text and pictures, with no butterfly logo. "Site view" opens the browser. Adding such an account shows no "couldn't load" note. [3238-3240]
- [ ] Open a comic and a podcast episode. Neither shows a "Partial story" note. [3135, 3136]

### The magazine (World Edition)
- [ ] Open a story from a site that stops at "Continue at" (The Hill). It shows the opening at once, then fills in the whole story within about 12 seconds. [3251, 3254]
- [ ] On the Fold, turn the cover forward 5 or more times, by tapping the edge and by swiping. The back of the lifting page always shows Contents, and the new spread appears without a touch. [3104]
- [ ] Press Back out of a story repeatedly. It goes story, then section page, then Contents, then out, and never bounces you to the cover. [2874, 2892]
- [ ] Turn on Battery Saver or Data Saver and open the magazine. Contents keeps its full story count and says "N ready, the rest load as you open them". Turn it off and reopen, and the count climbs until all are ready. [3166, 3168]
- [ ] Unfold and open the magazine. The cover is one photo across both pages, with no step in the darkening down the middle. Folded, it looks as before. [2896, 2897]
- [ ] Turn Android font size up one or two notches and open the magazine. The cover's "Swipe to open" stays inside the frame, and photo credits stay clear of other text. [2839]

### Sound
- [ ] On Wi-Fi and charging, the Compact natural voice downloads by itself (Settings, Listen shows "Downloading…"), and the first story then reads in it. It does not download on mobile data, when unplugged, or with Data Saver on. [2866, 2867]
- [ ] Settings, Listen, "Who reads" lists nine readers once the voice is ready. Pick one, and the next story is read by it. [2868]
- [ ] On the magazine's Contents page, "Listen to the briefing" welcomes you, reads each top story with its outlet, then signs off. Tapping it again stops it at once. [3147]
- [ ] Play a podcast and open the player. Set the skip times (for example Back 10 s, Forward 1 min). The round buttons, the mini player and the lock-screen buttons all jump those distances. [3130, 3131]
- [ ] While a story or podcast plays, check the lock screen and the notification shade. Back, play/pause and forward should be there and stay there. Note what else shows (photo, headline, site). [2355, 3006]
- [ ] Play a Short in the Shorts row and scroll away. The bottom bar shows its title and a pause button. Tapping it pops the Short up as an upright floating player, and scrolling back returns it to its tile. [3228-3230]

### Widgets and sharing
- [ ] On the home-screen Top Story widget, once you open the app and pictures arrive, more than one of the five stories carries a photo. It still updates after you leave the app. [3040, 3084]
- [ ] The widget buttons (Save, Listen, Previous, Next) are easy to tap on the Fold. Save and Listen appear only when the widget is wide enough. [2102, 2104]
- [ ] Open an .epub from Files or Downloads and choose CyPress Reader. The book is added and opens, whether the app was closed or already open. [2245]

### Updates and background
- [ ] Read for 10 minutes or more, leave the app for a few seconds and come back: it should not refresh. Away for 3 minutes or more, it should refresh. Waking the phone or a short Wi-Fi blip should not refresh. [3223, 3224]
- [ ] Leave the app on the home screen while sites refresh. No "check you're a person" screen ever pops up on its own. [3248]
- [ ] Open the Daily on mobile data, wait a minute, then switch to airplane mode. Every story in the issue opens with its text and pictures. With Data Saver on, it does not download on mobile data. [2992, 2993]
- [ ] Settings, Offline: "Today's issue" shows the story count, picture count and size in MB. Note the real size. [2998]

### Settings
- [ ] Open Settings and each of its pages. Settings sit in soft cards, a switch that is off shows an outlined track, and "More options" opens as its own page. Back returns you to the same scroll place. [3172, 3173, 3175]
- [ ] With Android font size at 130%, Settings' rows of pills wrap instead of running off the card. [3178]
- [ ] In the welcome steps (Settings, About CyPress, Redo setup), Get started, Skip and start with popular sites, and Restore from backup all work. [3181, 3182]

## Dynamic stutter fix (11 Dec 2026, branch claude/handoff-continuation-w7ukjv) - implemented, unverified on a phone
Emulator (device-test theme-speed, run 48731761388): while scrolling, Dynamic now has no more slow frames than Cypress (37 vs 49). Its remaining extra slow frames come while the screen is still and the page color fades; the emulator draws with software, a phone should not.
- [ ] Dynamic, All Stories and the Daily: flick quickly down and back up. Is it as smooth as Cypress?
- [ ] Stop on a story for a second or two. The page color should drift to the new tint smoothly, with no flicker; the top bar and the Today / This week bar change color along with the page, not ahead of it or behind.
- [ ] Start scrolling while the color is still drifting. It should jump to its new color at once (a small step), with no stutter under your finger.
- [ ] The bars' text and buttons stay crisp and on top during the color change; nothing shifts.
- [x] CONFIRMED on David's phone, 1.485 (11 Dec 2026): "Dynamic is working great". Scrolling smooth; the color drift at rest is fine on a real phone (the emulator's slow still-screen frames were its software drawing).

## 1.486 (type review, 11 Dec 2026) - check on the phone
- Daily: summaries in plain text under headlines; no dot alone at a line's start or end; "26 min ago"; nothing reads too small.
- Black & White story text: steady size (about 16px), comfortable lines.
- World Edition: story bar "< Edition | Aa | Listen | Share | Explain" fits one line; Contents ends on a whole row with "More stories"; Fold spreads: "Turn for more" right page only, last spread level; cover photo credit top-right of the picture; captions one short line.

## 1.487 (design review, 17 points) - check on the phone
- [ ] Story lists: headline larger and bolder than the summary; green check only on stories downloaded for offline.
- [ ] Side menu on the phone: no Daily / World Edition / All Stories rows (bottom bar has them); on the Fold they are still there. My Sites open.
- [ ] World Edition story: "Aa" opens the reading sheet (Size, Theme, Dim, Warm light); A-/A+ change the magazine text; close returns to the story.
- [ ] World Edition cover: Contents on its own line, title centered, dots only between items; cover lines clear of the issue number.
- [ ] Story "..." menu: Save on top, one column, round tags; story foot reads "1 of 6"; no site name over the headline.
- [ ] All Stories: Sections is the first chip; date and unread count on one line.
- [ ] Settings > The Daily: Card size Compact / Medium / Large; picking a Page layout while Compact goes back to Medium.
- [ ] Setup (Settings > About > run setup again): tiles name three sites; "More sets" shows seven more.

## 1.488 (send the edition to Kindle)
- [ ] World Edition > Contents > "Send this edition to Kindle" while stories are still downloading: shows "Waiting for the whole edition: N of M ready", sends by itself when all are in; one book arrives on the Kindle with every story, in magazine order.
- [ ] Tap the waiting button again: cancels, nothing sent. Offline / data saver: says why, no wait.
- [ ] On a black and white Kindle: cover shows "World Edition, US, No. N", bold CYPRESS and headlines, readable as a library thumbnail.
- [ ] 1.488 All Stories video card: tap the picture (not just Play) plays it; scroll away -> bar; tap bar -> larger player; scroll back to the story -> the video is back in its card and keeps playing.
- [ ] 1.488 Story lists (Cypress theme): all row headlines semi-bold and readable; on the open Fold, headlines and summaries larger.

## 1.489 (Kindle cover and contents)
- [ ] Send a World Edition to Kindle: the cover shows the magazine's cover picture (photo or drawing) between the name band and the cover story headline; readable as a library thumbnail on a black and white Kindle.
- [ ] The book's contents page: headlines with a small "site · N min" line, grouped by section, no numbers.

## 1.490 (screen check-up fixes)
- [ ] Open Fold, text 115%, Sepia Rosewood: the Daily's top headline shows in full, nothing peeking under it.
- [ ] Daily "Next up" heading: no cream box, paper texture shows. Phone All Stories: gap between a card and In brief.
- [ ] Newsprint at night: story photos clean. Cypress at night: a no-photo cover story's site banner is green, not purple.

## 1.491 (Google News rate fix)
- [ ] After a few refreshes, opening a Google News story (e.g. CNN, AP) opens the publisher's page, and Brave does not get Google's "automated queries" page.
- [ ] If Google does push back, news-search sites still show headlines (from Bing) and the app stops asking Google for 2 hours.

## 1.492
- [ ] Fold, story open: a "Text" button sits between Listen and More; it opens the panel with Pages or scroll.
- [ ] Scroll mode: the opening paragraph matches the others in size and spacing, and the big first letter spans two lines.

## 1.493 (cover melt)
- [ ] Phone, World Edition cover: the photo runs edge to edge behind the masthead and melts into a blurred wash of its own colors; no hard edge where the picture ends.
- [ ] Fold, World Edition cover: the photo spreads across both pages and fades into the blur behind the headline and below the summary.
- [ ] A face or main subject is never under any words. When it can't be kept clear, the cover stays framed as before.
- [ ] Turning the Fold or rotating redraws the melt without a flash or a stuck old picture.

## 1.494
- [ ] World Edition cover: the blurred background takes the photo's colors (warm photo, warm glow), and every line still reads easily.
- [ ] Phone cover: the lead story's label and headline sit directly under the photo; the two smaller stories and "Swipe to open" follow.
- [ ] A cover photo with two people (once an issue marks faces): both stay whole and clear of words, or the cover is framed as before.

### Unreleased (branch claude/dreamy-pascal-k1dygt): offline check on picture-less cards
- [ ] All Stories / Search: a story with no picture is painted in its site's color (big faint letter behind). Once downloaded, its check mark (bottom right) is a pale green you can see clearly, day and night, in each theme. The Daily's checks on paper stay the usual green.

## Unreleased (branch claude/dreamy-pascal-k1dygt): library stored in parts (expert review x2)
- [ ] After updating, your saved stories, highlights, read marks and history are all still there (the first save after the update splits them into their own storage).
- [ ] Close and reopen the app: saved stories and highlights still there; reading position kept.
- [ ] Settings > storage line still shows a sensible library size.
- [ ] Restore a backup, then Undo: the library you had comes back, saved stories included.

## Unreleased (expert review x3: large text)
- [ ] Phone text at 130% (Settings > Display > Font size), small phone: bottom bar labels sit on one line (Daily, Edition, All, Saved, Search); at normal text on a wide phone they keep the full words (The Daily, World Edition, All Stories).
- [ ] Newsprint, Daily cover at 130%: the two boxed facts (stories/minutes, ready offline/No.) stack one above the other, same width, nothing cut at the right edge. TalkBack still reads "The Daily", "World Edition" on the bar.

## Unreleased (expert review x4: World Edition print and taps)
- [ ] World Edition cover on the phone: the date line ("US Edition · Sat, Dec 12, 2026 · No. 18") is readable (11 px or more); on a small phone at large text it breaks onto two lines instead of running off. "‹ Contents" and "Change edition" are easy to hit with a thumb.
- [ ] Story bar in the magazine: Back, Aa, Listen, Share, Explain look the same but are easy to tap (48 px tall). With A+ (Large / Extra large) the small labels across the magazine grow too.

## Unreleased (expert review x5: tap targets)
- [ ] Side menu: no color dot beside site names any more; tapping a site row anywhere opens it, rows feel easy to hit (48 px). Long-press a site: its settings sheet has a Color row; changing it recolors that site's picture-less cards.
- [ ] Easy to hit with a thumb, look unchanged: the "Why" circle on the Daily cover, the card Save star, "Mark read" and the fold arrow on All Stories sections, the topic chips (Developing row), the story top bar buttons.

## Unreleased (expert review x6: Undo and TalkBack)
- [ ] With TalkBack on: unsave a story - the "Undo" message is read out and stays about 15 seconds; swipe to the Undo button, it stays while focused. Without TalkBack: 6 seconds as before.

## Unreleased (expert review x8: launch color)
- [ ] Cold start the app (swipe it away first): the launch screen is cream paper by day (deep green with the phone in dark mode), then your theme - no green-then-navy flash. A brand-new install also starts on paper, not navy.

## Unreleased (expert review x9: phone contrast)
- [ ] Turn on the phone's high-contrast / contrast setting (Android 14+: Settings > Accessibility > Color and motion > Contrast "High", or High contrast text): CyPress switches to Black & White with High Contrast once and says so. Switch it off in Settings: it stays off. (WebView may not pass the setting on - if nothing happens, note which phone setting was tried.)

## Unreleased (expert review x10: 11px floor)
- [ ] Small labels across the app (Deal tag, story tags, list-view times, menu "22 min to read", cover dates) read at 11 px or more; nothing new wraps or overflows at 115% and 130% phone text.

## Unreleased (expert review x11: card letter)
- [ ] Picture-less cards (site-color cards): the faint letter is a small monogram top right, beside the site name, never under the headline or the time row - day and night, All Stories and Search.

## Unreleased (expert review x12: counts)
- [ ] Daily cover player line says "40 stories · 1 hr 38 min" (not "40 left"); All Stories says "· 59 new". Settings > Look > Hide counts: numbers and the reading streak go, dots stay beside sites with something new.
- x14/x21/x22 (messages): error messages now end with the next step; "Sleep timer stopped", "Remove limited sites…", shorter toasts and tips. Read a few on the phone (storage full, backup restore with a wrong file, Kindle send) — check none is cut off and each says what to do next.
- x26 (web update check): on the website app, after a new version goes live, the "A new version of CyPress is ready" bar appears within a visit or two and Refresh opens the new version straight away (no second download). Settings > About > Check for updates says the right thing both ways.
- x25 (Android 13+): Settings > Apps > CyPress > Language shows English (United States) as the only choice; Settings > Apps > CyPress > Notifications still lists Reading aloud, Keyword alerts, Morning pack, Big stories, Digest.
- x19 (Android 14+, predictive back on): on All Stories or the Daily with nothing open, start a back swipe slowly - the home screen should peek in behind CyPress (Android's own preview), and letting go leaves the app. With a story, menu or dialog open, Back still closes that first and the story still shrinks under the finger.
- x18 (unfolded Fold, a long story in two-page view): the footer shows only a page number at each outer corner (1 ... 2), lined up with the text; no site name, section or cut-off headline.
- x23 (first run, welcome screen): the three example stories sit inside a thin, slightly tilted phone outline with "Examples" above it, so they read as a picture; Get started is still on screen without scrolling on a small phone.
- x16 (Capacitor 8, edge to edge, Android 15/16): the app now draws under the status bar and gesture bar. Check on the phone: (1) The Daily, All Stories, Saved, Search - the header sits below the status bar, and when it slides away while scrolling, a strip of page color stays behind the clock/battery; (2) open a story - Back/Listen/Aa sit below the status bar; (3) side menu - the crest is below the status bar; (4) World Edition cover - the photo runs right to the top under the clock, with the text clear of it; (5) the tab bar sits above the gesture bar and nothing is hidden behind it; (6) type in Search or Add a site - the keyboard pushes the page up, nothing covered; (7) first-run welcome screen; (8) Fold unfolded, the same. Also: the app still installs over the previous version (same signature), and widgets, Listen and notifications still work.

## 1.495 (expert review x1-x26, 2026.12.12g) - phone checks
- Edge to edge (Capacitor 8): page draws under status/nav bars on WebView 140+, nothing hidden behind them (emulator proved only the padded fallback).
- Back on the first screen shows Android's home preview; Back with a story/sheet open closes it.
- Launch screen color: Cypress paper by day, dark green at night; first frame = your theme.
- TalkBack: Undo stays 15 s and waits while focused.
- 130% text: bottom bar labels shorten instead of wrapping; Daily cover ears stack.
- Site long-press menu: Color picker changes the site's color.

## 1.496 (self-check leftovers)
- Story first page: the big first letter sits close to the rest of the word in every theme and font (no "O fficials" gap); round letters (O, C) a hair from the text, straight ones a little further.
- Fold, story open beside the list: the site name in the story bar shows in full on page 1.
- Fold, All Stories: the cover story picture in the left column is wide (3:2), not square.
- Usage counts on: after installing 1.496 over 1.495 nothing extra is sent (first run records the version); after the NEXT update, Insights shows a check-in for the old version marked as an update. Settings > the usage counts preview lists "Sites that could not be reached".

## 1.497 (buttons under the phone's bars, edge-to-edge)
- [ ] Fold unfolded: side list - Settings and "Add a site" are above the navigation bar and tap normally.
- [ ] Fold + phone: World Edition cover - "‹ Contents" and the photo credit sit below the status bar; Contents taps.
- [ ] Phone: open the side menu - the "Your sites" close button is below the status bar.
- [ ] Phone: World Edition cover - photo runs to the top edge and fades into its color; "Contents" and "Photo: ..." readable over it; CyPress name under the photo; at most two "inside" lines (one under a long headline); nothing under the bottom bar.
- [ ] Fold: cover - "Contents" and the credit are plain words (credit top right), no page numbers 1/2, the two columns end on one line.
- [ ] Small-photo day (first issue after this build that says "soft" in its edition log): phone shows a rounded square with the name under it; Fold shows the square on the left page, lead and Inside this issue on the right. Look at the Fold spacing - drawn only in the cloud.
- [ ] Small phone / larger text: cover headline and "Swipe to open" still fit (the inside lines drop away on short screens).

## 1.498 (more usage counts) - needs a phone
- With "Share anonymous usage counts" on: Settings > "See what is sent" lists the new lines after using them - Daily shown, All Stories shown, magazine opened, magazine pages turned, read to the last page, magazine stories opened (painting / photo / no picture), podcast episodes started, videos played, opened from a widget button, opened from a link or shortcut. Checked in a browser copy: the three tabs and a widget button. NOT checked anywhere: page turns, last page, podcast, video (need real swipes and real playback).
- A week later (or after the next update) cypressreader.com/insights shows the new cards "How far people read the magazine" and "Daily, All Stories or the magazine".

## Audit fixes (after 1.498, not built yet) - needs a phone
- [ ] Listening: start a story being read aloud, lock the phone for 10+ minutes - it keeps reading and moves to the next story; the lock-screen controls still answer.
- [ ] Sleep timer while a podcast plays: "5 more minutes" adds time to the podcast (not to read-aloud); the timer button steps on from the value it shows; the last-minute fade does not restart the episode.
- [ ] World Edition on larger text (phone Settings > Font size large): no headline runs off the page; after reading a story and changing text size, the pages re-fit when you come back.
- [ ] First launch on Wi-Fi: only a couple of stories download ahead at a time; on mobile data none do just because you touched a card.
- [ ] Add a site > scan a code: the camera opens (the permission prompt appears the first time).
- [ ] Notifications and widgets: a NEW notification or widget story tap opens that story. (Ones that were already on the screen before the update open the app only - expected.)
- [ ] Another app trying to hand CyPress a web address through its private door is ignored (nothing opens).
- [ ] Edge swipes: swiping in from the very edge is the phone's Back; a little further in opens the side menu; in a scrolling story the same holds.
- [ ] Settings > Notifications: turning on the edition notification with the edition off turns the edition on and says so; the permission prompt appears.
- [ ] End of the Daily: "Remind me" turns on the next-edition notification and says when it will come.
- [ ] Widget "Save" while the app is closed for a few hours: the story is in Saved when the app opens.
- [ ] TalkBack on, World Edition: "Previous page" and "Next page" buttons are announced and turn the page.
- [ ] Site sheet (long-press a site > settings): the four switches flip and stick; "Open stories in" offers "Same as my setting".
- [ ] Reader, Literata: italic words are a true italic, not a slanted regular.
- [ ] Newsprint theme: toasts, switches, tab bar and picture corners are square.
- [ ] Restore from a backup file, then Settings > "Go back to an earlier day" within a day: the earlier library comes back.
- [ ] Mouse or keyboard (tablet/Chromebook): wheel, Page Up/Down, Space, Home, End turn pages in the reader and the magazine.

## 1.500 (phone notes, 14 Dec)
- [ ] Phone, list at the top: pull down to refresh. The tree and its falling leaf sit fully inside the bar, under the status bar, with nothing cut off at the top. Also check on the Fold.
- [ ] Daily: every section top (02, 03...) looks like The Front Page: ornament, number centered between two rules, same title type, centered line under it - in Cypress, Newsprint, Sepia Rosewood, Black & White.
- [ ] This week ("Seven long reads") and All Stories > Quick reads / Deep reads: the title is centered under its small label.
- [ ] Older Pixel: during a refresh, slide the All Stories chip row (For you / Top stories / Quick reads...): it no longer jumps back and forth.
- [ ] Phone: the bottom bar sits on the bottom edge, full width, buttons above the gesture strip; no story shows below it while scrolling. Mini player and toasts sit just above it.
- [ ] World Edition phone cover: the date line reads 'International Edition · Mon, Dec 14, 2026' with no 'No. 20'; 'Swipe to open' sits at the right.

## 1.501 - site view on a bot-checked site, card taps
- [ ] Open an AP News story, switch to site view: it shows the story, or the line 'This page isn't loading right now' with Open in browser - never a blank white page.
- [ ] Fold, All Stories, after a background refresh: tap several cards (and their stars) - each opens / saves the story shown on that card, never another one.

## 1.502 - four layout touches from the self-check
- Newsprint, Daily cover with a big type headline: lines no longer touch.
- Search on a phone, a story with no picture: no tall empty dark band above the headline.
- Fold, Daily cover: the two small stories side by side start their headlines level, even when one label wraps.
- Fold, Daily list: cards with no picture line up with the lead card's left edge.

## 1.503 (20 Dec 2026): Play Daily box, drop cap, Settings rows, replacement sources
- [ ] Fold, Newsprint (also High Contrast at larger text): on the Daily cover the Play Daily button fills its own row under the "40 stories" line, no hole beside it. Phone: button still sits beside the words.
- [ ] A story's first big letter sits tight against its word ("Officials", not "O fficials") in Black & White, Sepia Rosewood and Cypress, at normal and larger text.
- [ ] Settings in Newsprint and Black & White: rows are evenly spaced; the privacy line has room at larger text.
- [ ] Add a site > browse: the 16 suggested sites that had stopped loading now show stories.

## 22 Dec 2026, head-to-toe review (1.504) - needs a real phone
- The Daily cover: a face in the photo is not covered by words; if the face cannot be avoided the photo hangs clean above the headline.
- The days-in-a-row stamp: brass, a soft buzz when it lands; no dots or stars in the logo.
- Play Daily: a short welcome, a pause works during it, "Play 10 / 20 minutes", speed kept per show, "Hear it" plays the voice sample.
- Settings, The Daily: "Tell me when The Daily is ready" asks for Android's permission; the notice says "The Daily is ready" and opens The Daily at its cover; the weekly one opens This week. The headline on it is from this edition (or the story most of your sites are running), never yesterday's.
- Search opens its own page; the Almanac (Stats, or the card in December) and its share picture.
- A story saved hours ago shows "Updated since this was saved" when its page changed.
- TalkBack: the first word on opening a story, how many stops a card makes, the "…" button under each card with a switch or voice control; messages stay up long enough; Undo.
- Captions on videos follow the phone's caption setting; the dyslexia font works in airplane mode; 200% text (Daily, story, magazine last page); sideways screens; a half-open Fold.
- Alerts: the picture, Save, Listen and Mute This Story buttons. Mute one big story, wait for the next hourly check: no more alerts about it for a week, other big stories still come. The quiet "more stories" notice makes no sound.
- Quick settings tile (Play Daily) and the World Edition shortcut on a long press of the app icon.
- Sharing: the same link shared twice, a page with no link in it.
- Look up a word: the card shows a meaning, and closes without turning the page.
- A live report (Guardian or BBC "live"): updates with their times, newest first, no "min left".
- Near You: type a town, add a suggested local paper; its stories carry the paper's own name.
- Podcast downloads: the arrow in the player on mobile data says it waits for Wi-Fi, a second tap downloads now, the percentage climbs with the app closed, airplane mode plays it, a jump forward works, it goes away once heard. Site settings, "Keep the newest episode ready": the next episode arrives on Wi-Fi by itself. Remove a download while it plays.

## 1.505 (22 Dec 2026)
- Fold, end of a story with the next story's cover on the right page: swipe left on the cover opens that story; a tap shows no blue flash.
- World Edition: Menu (top right) opens the side bar on any page; Back closes it; picking a site leaves the magazine.
- 5-minute version: Back gesture returns to the Daily, not out of the app.
- Side bar on the Fold: no empty band between "Your sites" and the logo.

## 1.506 (22 Dec 2026): the audio player
- [ ] Fold open and closed: tap the small player bar. The big player rises out of the bar in one smooth move, the cover picture travelling with it; closing (the x, a swipe down, Back) runs it backwards. No jump at the start, no picture catching up late.
- [ ] The jump-back and jump-forward numbers sit inside their rings, in the bar and in the big player.
- [ ] A story with a photo: the blurred photo behind the controls looks as before.

## 1.507 (22 Dec 2026): the open reports and the page-turn errors
- [ ] Fold, a story whose last spread has an empty left half: the page turns with the paper curl, not a jump.
- [ ] An Android Authority story starts with the story, no "Get more Android Authority in Google / Add to favorites".
- [ ] Open Culture and The Atlantic (when read through Google News): no entry that never loads because it is a sign-in page or a plug-in folder.

## 25 Dec 2026 repair round (not in a build yet)
- [ ] Phone text size at its largest, Fold open: The Daily's cover name is not printed over in Newsprint, the side menu says the whole "CyPress", Settings does not run off the menu.
- [ ] Tap the weekly notice: it opens This week, not today's Daily.
- [ ] Fold half-open while a story is read aloud: the full player sits on the lower half (never confirmed on a real hinge).
- [ ] Play 10 minutes on The Daily: about 10 minutes of stories, and "Play the whole Daily" keeps going past ten stories.
- [ ] Speed up one podcast: another podcast still plays at its own speed.
- [ ] A Guardian live report opens in a second or two, newest update first.

## 25 Dec 2026, the review picks (after 1.508)
- Hidden words on the phone itself: hide a word in Settings, wait for the next background check: no notice, morning pack or widget row may show it. Implemented, unverified.
- Fold and unfold in the middle of a story: the line at the top stays at the top. Checked on a screen, not on the Fold.
- Backup: the file now carries the full text of saved stories; restore it on the other phone and open one with no connection.

- [ ] **Listening, on the phone (25 Dec 2026, picks Listening 1 to 5):** Listen to this edition plays every story in order with the screen off and picks up where it stopped; a single story carries on from the sentence it stopped at; your own Up Next list is still there after Play Daily and plays after it; next and previous on the lock screen and headphones match the buttons in the player.

- [ ] **On the phone (25 Dec 2026, picks Accessibility 1, 2 and Speed 1 to 4):** with TalkBack on, moving through a story turns the page to where the voice is, the two page buttons under a story and at the bottom right of the magazine work and say the page; opening the app on mobile data uses noticeably less data; All Stories and The Daily come back at once after a story is closed.

- [ ] **On the phone (25 Dec 2026, picks Offline 1 to 3, Safety 2, Books 1):** in airplane mode after a full close, The Daily's pictures and the World Edition's paintings show; a book set to Pages never cuts its last line; a link opened from another app carries its own site's name. The shared-story page's preview card (the address instead of the sender's name) needs the site worker published once: David's call.

- [ ] **On the phone (25 Dec 2026, picks Outside 1 to 3):** place any CyPress widget with the app never opened to Settings: it fills by itself in a minute or two ("Getting your stories" meanwhile); through the day the Headlines widget keeps the same six stories in the same order until the next edition, unless three of your sites report something new; tapping The Daily notice opens The Daily with that very story on the cover (or first on The Front Page when its picture is small); the big-news notice works again.

## Picks rounds 2 to 4 (25 Dec 2026, after 1.508) - implemented, unverified on a phone
- The Daily cover on the phone: the whole photo, one headline, and the smaller headlines standing just below the cover.
- The magazine cover on the Fold: the whole picture shows, and its colors are its own.
- Evening bars and pages in Cypress: no blue haze.
- The Daily stops after its first stories: "Show N more from today" opens the rest and keeps your place.
- After three days away: "While you were away" stands under the cover, with "Read these".
- A fresh install: the first screen shows today's magazine cover and "Read today's issue".
- A story's lead photo carries its caption and who took it, also after the story was saved for offline.
- World Edition (rounds 4, needs the next real issue): a summary's "made with AI" line opens a box with the sentence from the story; the editor's page is a letter signed Cy with the rules under it; a painted animal only where the headline is about one; the evening issue has a Long read, From the archive and Ideas.
- The spare page (code-3): implemented and tested in a browser; on a phone it needs one build broken on purpose. Look for "Opened the previous version while we fix this one." after the third start.

## After 1.508: photo viewer, recipes, screen, night pictures, story buttons, line step (25 Dec 2026) - implemented, unverified on a phone
- [ ] Photo viewer: pinch zooms at the fingers, double tap zooms where you tap, edges bounce softly, swiping shows the next photo beside this one; closing goes back to its place in the story.
- [ ] A story that did not arrive says so in one line, with "Read it on [site]"; the same offline says it is not on this phone yet.
- [ ] A recipe whose steps were missing now has them; "Cook" opens the steps large and the screen stays on.
- [ ] Screen: set the phone's own screen timer to 30 seconds. An open story and the World Edition keep the screen on; ten minutes after the last touch the phone switches off by itself. A voice, a video, hands-free reading and Car mode keep it on.
- [ ] At night a chart or a white picture in a story is dimmed to paper; a photo is not; a tap shows true colors. No picture may be seen to darken after it appears.
- [ ] Phone: words under Back, Listen, Text, More. More > "Hide everything but the words"; its button brings them back.
- [ ] Fold: lines on the two pages sit level, also past pictures and headings. Newsprint and Sepia Rosewood story text looks as large as Cypress.
- [ ] Opening and closing a story: the picture grows out of its card and shrinks back into exactly its frame, no flash of a bare list, no stutter (phone and Fold). Pulling a story down shows the list behind it.
- [ ] World Edition: a story grows out of its small picture and headline; Back runs it in reverse (phone and Fold).
- [ ] First setup: every path ends on "Which is easiest to read?"; the sample sizes match the stories afterwards, also with the phone's own text size raised.

## Books, one opening for sites (25 Dec 2026, implemented, unverified on a phone)
- Add a Project Gutenberg book again: its chapters are the real ones, the license is gone, and your place, bookmarks and highlights are where you left them.
- Tap a note mark in a book, then "Go to the note", then the phone's Back: you are on the same page.
- Books page on the open Fold: last book read with its sentence, magazines under it, four covers across.
- Open a site and a folder: name, mark, count, line, then the lead story. The site's mark appears the first time after a few seconds.
- World Edition on a tablet held sideways: list pages at full size, no cut summary.

## Deep review round 6, first part (branch, 25 Dec 2026) - implemented, unverified on a phone
- Stats: "Read on N days in December" with a dot per day; a day runs 5 AM to 5 AM; a flight across time zones does not break the run.
- World Edition last page: "Keep this issue". Kept issues show as small covers in Saved, open again weeks later, and still open their stories offline.
- Saved: one slim line ("Your shelf", counts, Listen), then one row that slides; Pick stories and Share this list are behind More. Fewer than five saved stories: no row.
- Search: one compact row per story, best match first, the matching sentence with your word in bold; "You read this" finds stories you finished long ago (words kept from now on). Clear history erases those words; Undo brings them back.
- World Edition: select words in a magazine story: the bar appears, four colors and a note; the highlight is still there on reopening, is on the Highlights page with the issue number, and opens back in the magazine. Check it does not fight the page turn or swipe.
- World Edition on the open Fold with a photo that fails to load: the opening page is laid out again instead of standing half empty.
- Add a site: paste an Apple Podcasts show link and a Spotify show link; both should show the cover, "Podcast" and the latest episodes (Spotify also asks "Is this the one?").
- Import a list of sites with a Reddit one in it: the question says it is set aside; after it one page counts who is ready and lists who did not answer.
- Manage your sites: one row each, trouble first; a long press on a row picks several to move or remove.
- A podcast (or a folder of only podcasts): cover, "Play latest", plain episode rows with a round play button that starts without opening the page. New counts only episodes since you followed the show.
- An episode of Darknet Diaries: "Read this episode" sets the words as a story; while it plays the spoken line is marked and the page follows; a tap on a paragraph takes the sound there.
- Widgets (Android 12+): with Newsprint, Sepia Rosewood or Black & White following the phone, the widgets turn dark at night while the app is closed. Photos look sharp on the open Fold; the page number is not covered by the buttons.
- Phone's share list on a web page: 'Save to CyPress' says Saved for later and stays in that app; the story is in Saved the next time CyPress opens. 'Open in CyPress' shows the box. Settings, The Daily, Tell me when it is ready: World Edition or Both gives a silent notice with the cover when an issue is out.
- (1.509) MORNING PAPER, implemented and unverified on a phone: leave the phone on Wi-Fi overnight, open CyPress after the morning notice. The new Daily should be there at once with every story opening instantly, and the notice should come only when it is ready (an hour late at most). Check a few nights; battery use overnight should not change noticeably.
- (1.509) LIBRARY COPIES, implemented and unverified on a phone: Settings, Sites & backup, Go back to an earlier day lists a day after the app has been put away once. New or reset phone set up from the old one (Google backup on): the first screen says Welcome back with Use It and Start Fresh. Coming from another phone? on the first screen offers Scan the Old Phone; two phones needed.
- (1.509) WEBSITE, implemented and unverified on a phone: on cypressreader.com tap Try it live; the demo fills the screen, Back leaves its own screens first and then the demo, Close leaves at once. On an iPhone the button says Try it live.
- (1.509) COVER AND WELL, implemented and unverified on a phone: open Fold held upright, the Daily's cover shows the whole photo between the date and the headline. Tap a picture in The Well: it fills the screen, swipe through up to ten, past the last one closes, Read the story opens it. Beyond your sites under the World Edition box.
- (1.509) SWIPE TO THE NEXT STORY, implemented and unverified on a phone: in a scrolling story swipe left (clearly sideways) on the phone and the Fold; the next story follows the finger, a third of the way or a flick lands it. Swipe right from the middle returns to the story before, at your place. Check slow diagonal scrolling never triggers it.
- (1.509) Side menu labels at Android's largest text sizes: two in a row, nothing outside the menu. Implemented, unverified on a phone.
- - [ ] (1.509) After about a week of reading at the same hour, the last page of The Daily offers a quiet note at that hour, once. Yes sets it. No notice comes for an edition you already opened.
- - [ ] (1.509) World Edition: the cover's top left says Close and goes back; the last page shows every picture of the issue and a tap opens its story; the date reads like DEC 25, NIGHT.
- - [ ] (1.509) Fold: a YouTube video runs across the page with More from this channel on the right; in a two-thirds split screen the bottom bar is there; side by side, a turned page slides under the list.
- - [ ] (1.509) At the end of a story pull up: the next story's headline and photo rise with the finger, a tick at a quarter of the screen, let go to open. Swipe the small player down: it stops, and Carry on brings it back at the same place. Hold a story, slide to Save, let go. Tap the lit tab far down a list, then the arrow (or the tab again) goes back.
- - [ ] (1.509) Add a site: tap Add (it says Added at once), tap a row for a preview with a picture, tap the folder to change it. At the end of a site's page (Smitten Kitchen, Colossal, Rolling Stone) the line Older stories appears.
- - [ ] (1.509) Settings, Sites & backup, Bring in saved stories: choose a real Instapaper CSV file on the phone.
- - [ ] (1.509) Playback settings in a story's menu opens the one full player; Voice pill, One sentence skip and Play next story work there with the phone's own voices. Stop the Daily part way: the button says Keep listening with the time left. Share a story to a message app: headline in quotes, site, link.
- Power 7: go through a tunnel (airplane mode for a minute) while the Daily is getting ready: missing pictures and stories must arrive by themselves within about a minute of the signal's return. Offline mode: saved pictures show, the others are no-picture cards, and turning it off reopens the app once Settings is closed.
