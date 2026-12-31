# CyPress Reader: the app's own check-up

Every night the app is opened in eight awkward situations (small screens, larger text, night, different themes, "Smoother scrolling" on and off, one site, no sites, no connection), every main screen is photographed, and the photographs are looked over for anything broken or ugly. This page is the last seven nights. It only reports; nothing is changed in the app.

## 5 tests of 236 failed last night

- **continuous**: FAIL 1100 paged end of story shows what is next {"first":"https://w.test/0/1","card":true,"cardTitle":"Story 11 about unique b","nextIs":"Story 11 about unique b","said":true,"armed":false,"after":"https://w.test/1/1","advanced":true,"offHasCard":false,"offNoCard":true}  
  Changed since it last passed: 1.520: version and release notes; Look 2: every story list wears the For You look, in all five themes; Third exam, round 3: packs with Undo, nearest word in search, sheets from the bottom, sideways bars, largest text; Third exam, round 2: order in Top Stories, sideways phones, named choices, magazine pages on big screens
- **card_scrim**: FAIL phone: text on a bright busy photo keeps a contrast of at least 10:1 (measured 9.0) 8.99  
  Changed since it last passed: 1.520: version and release notes; Look 2: every story list wears the For You look, in all five themes; Third exam, round 3: packs with Undo, nearest word in search, sheets from the bottom, sideways bars, largest text; Third exam, round 2: order in Top Stories, sideways phones, named choices, magazine pages on big screens
- **cover_rules**: FAIL 360x740 gazette: photo hardly shows (24% of the cover) but is still there  
  Changed since it last passed: 1.520: version and release notes; Look 2: every story list wears the For You look, in all five themes; Third exam, round 3: packs with Undo, nearest word in search, sheets from the bottom, sideways bars, largest text; Third exam, round 2: order in Top Stories, sideways phones, named choices, magazine pages on big screens
- **cover_art**: FAIL [412x860 photo/tiny] a photo that cannot be used is logged and the cover switches to its designed fallback {"cls":"dcov dce dct-fb land","h":658.703125,"gapTop":51.921875,"gapBot":0,"fill":0.8756315677111749,"img":false,"imgOk":false,"quote":false,"num":true,"band":false,"lines":1,"svgOp":1,"lo  
  Changed since it last passed: 1.520: version and release notes; Look 2: every story list wears the For You look, in all five themes; Third exam, round 3: packs with Undo, nearest word in search, sheets from the bottom, sideways bars, largest text; Third exam, round 2: order in Top Stories, sideways phones, named choices, magazine pages on big screens
- **tr_redraw**: FAIL headlines whose translation is known are translated as the page is drawn {"first":{"orig":0,"tr":0},"again":{"orig":0,"tr":0}}  
  Changed since it last passed: 1.520: version and release notes; Look 2: every story list wears the For You look, in all five themes; Third exam, round 3: packs with Undo, nearest word in search, sheets from the bottom, sideways bars, largest text; Third exam, round 2: order in Top Stories, sideways phones, named choices, magazine pages on big screens

**The week so far:** 7 nights checked, 420 screens photographed. **0 broken, 16 that look wrong, 77 small details**. Looking at the photographs has cost about $1.68 this week.

## The Android parts: all 6 work

Tried on a pretend Android phone on Wednesday, December 30, app version 2026.12.30a. It runs again whenever these parts change.

- **Works** - Saving a page from another app. [Photograph](android/note.png)
- **Works** - The two notices. [Photograph](android/13-notices-shade.png)
- **Works** - Making and restoring a backup. [Photograph 1](android/14-backup-saved.png), [Photograph 2](android/15-backup-asks.png), [Photograph 3](android/16-backup-back.png)
- **Works** - Placing each widget. [Photograph 1](android/17-widgets-placed-top-story.png), [Photograph 2](android/18-widgets-placed-headlines.png), [Photograph 3](android/19-widgets-placed-ticker.png), [Photograph 4](android/20-widgets-placed-continue-listening.png), [Photograph 5](android/21-widgets-placed-the-daily.png)
- **Works** - A broken version hands over to the spare one. [Photograph 1](android/22-spare-start1.png), [Photograph 2](android/23-spare-start3.png), [Photograph 3](android/24-spare-spare.png)
- **Works** - Drawing each widget. [Photograph 1](android/25-widgets-halcyon-top-4x3.jpg), [Photograph 2](android/26-widgets-halcyon-top-4x3-page3.jpg), [Photograph 3](android/27-widgets-halcyon-top-2x2.jpg), [Photograph 4](android/28-widgets-halcyon-headlines-4x3.jpg), [Photograph 5](android/29-widgets-halcyon-headlines-4x1.jpg), [Photograph 6](android/30-widgets-halcyon-headlines-2x2.jpg), [Photograph 7](android/31-widgets-halcyon-ticker.jpg), [Photograph 8](android/32-widgets-halcyon-daily-4x2.jpg), [Photograph 9](android/33-widgets-halcyon-listen-4x1.jpg), [Photograph 10](android/34-widgets-halcyon-daily-4x3.jpg), [Photograph 11](android/35-widgets-rosewood-top-4x3.jpg), [Photograph 12](android/36-widgets-rosewood-top-4x3-page3.jpg), [Photograph 13](android/37-widgets-rosewood-top-2x2.jpg), [Photograph 14](android/38-widgets-rosewood-headlines-4x3.jpg), [Photograph 15](android/39-widgets-rosewood-headlines-4x1.jpg), [Photograph 16](android/40-widgets-rosewood-headlines-2x2.jpg), [Photograph 17](android/41-widgets-rosewood-ticker.jpg), [Photograph 18](android/42-widgets-rosewood-daily-4x2.jpg), [Photograph 19](android/43-widgets-rosewood-listen-4x1.jpg), [Photograph 20](android/44-widgets-rosewood-daily-4x3.jpg), [Photograph 21](android/45-widgets-oled-top-4x3.jpg), [Photograph 22](android/46-widgets-oled-top-4x3-page3.jpg), [Photograph 23](android/47-widgets-oled-top-2x2.jpg), [Photograph 24](android/48-widgets-oled-headlines-4x3.jpg), [Photograph 25](android/49-widgets-oled-headlines-4x1.jpg), [Photograph 26](android/50-widgets-oled-headlines-2x2.jpg), [Photograph 27](android/51-widgets-oled-ticker.jpg), [Photograph 28](android/52-widgets-oled-daily-4x2.jpg), [Photograph 29](android/53-widgets-oled-listen-4x1.jpg), [Photograph 30](android/54-widgets-oled-daily-4x3.jpg)

## Thursday, December 31 - app 1.520

- **Looks wrong** - The Daily, a screen or two down. The right pane of the wide screen shows only a small logo and issue number floating in a large blank area. The left column is a long dark card, so the two sides look unbalanced and empty.  
  Seen on the unfolded Fold, normal text, day, Black & White theme, Smoother scrolling off. [Photograph](nights/2026-12-31/02-daily-lower.jpg)
- **Looks wrong** - The Daily, a screen or two down. At the top of the screen, a line of bold headline text (ending in "Southern California", with "31 outlets" beside it) is sliced in half by the top edge. The tab underline also cuts through it, so the words are half hidden and hard to read.  
  Seen on a phone, normal text, night, High Contrast theme, Smoother scrolling on. [Photograph](nights/2026-12-31/03-daily-lower.jpg)
- **Looks wrong** - The Daily, a screen or two down. At the top of the scrolled screen, the end of a headline ('slams Southern California') and '31 outlets' run underneath the header's red tab indicator and black line. The text is clipped and collides with the tab bar.  
  Seen on a phone, normal text, day, Newsprint theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-31/06-daily-lower.jpg)
- **Small detail** - The Daily, a screen or two down. At the very top, the red tab underline and the rule overlap the '2-min read +13 more sites' line. The text is jammed up against the header edge and looks clipped.  
  Seen on a small phone, text at 115%, day, Newsprint theme, Smoother scrolling on. [Photograph](nights/2026-12-31/01-daily-lower.jpg)
- **Small detail** - Settings. The round close (X) button at the top right sits partly past the right edge. It is not lined up with the right edge of the boxes below, and its circle looks nearly cut off at the screen edge.  
  Seen on a small phone, text at 115%, day, Newsprint theme, Smoother scrolling on. [Photograph](nights/2026-12-31/01-settings.jpg)
- **Small detail** - All Stories. On the left, the Mondays card sits over the cover picture, which is cropped and cut off at the right edge. The card hangs below the picture and overlaps its lower edge, so the image seems to end awkwardly behind the white box.  
  Seen on the unfolded Fold, normal text, day, Black & White theme, Smoother scrolling off. [Photograph](nights/2026-12-31/02-all.jpg)
- **Small detail** - Settings. The Cypress, Newsprint and Sepia Rosewood theme previews and the settings page itself have a warm cream tint, which looks off in a Black & White theme. The page background and sidebar tint are slightly warm rather than neutral gray.  
  Seen on the unfolded Fold, normal text, day, Black & White theme, Smoother scrolling off. [Photograph](nights/2026-12-31/02-settings.jpg)
- **Small detail** - Settings. The close (X) button at the top right has a thick outline box that is taller than the header and sits right against the search box below it. It also sticks out past the right margin that the rest of the content follows, so it looks misaligned.  
  Seen on a phone, normal text, night, High Contrast theme, Smoother scrolling on. [Photograph](nights/2026-12-31/03-settings.jpg)
- **Small detail** - All Stories. The 'Mondays' headline in the card over the big picture is clipped at the bottom by the bottom bar, and the card's text also looks tight. This is minor and mostly caused by the bar covering it.  
  Seen on a small phone, text at 130%, night, Sepia Rosewood theme, Smoother scrolling off. [Photograph](nights/2026-12-31/04-all.jpg)
- **Small detail** - Settings. The round close (X) button at the top right sits right at the screen edge. Its ring nearly touches the right edge and the Search settings box below it, so it looks cramped and off-center with the rest of the layout.  
  Seen on a small phone, text at 130%, night, Sepia Rosewood theme, Smoother scrolling off. [Photograph](nights/2026-12-31/04-settings.jpg)
- **Small detail** - A story, first page. The 'Team wins' card in the left list has a large empty gap between the headline and the footer line. The card looks hollow, as if a picture or summary is missing.  
  Seen on the unfolded Fold, text at 115%, day, Cypress theme, Smoother scrolling on. [Photograph](nights/2026-12-31/05-story.jpg)
- **Small detail** - Settings. The round close (X) button at the top right sits against the right edge of the screen and looks cropped or clipped. It has almost no margin compared with the rest of the layout.  
  Seen on the unfolded Fold, text at 115%, day, Cypress theme, Smoother scrolling on. [Photograph](nights/2026-12-31/05-settings.jpg)
- **Small detail** - All Stories. The 'Panels / Mondays' card hangs over the bottom of the big picture, but the picture is wider than the card and runs off both screen edges. The picture and the card are misaligned and look awkward, and the picture's bottom edge shows beside the card.  
  Seen on a phone, normal text, day, Newsprint theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-31/06-all.jpg)
- **Small detail** - Settings. The round close (X) button at the top right sits too far right and is partly cut off at the screen edge. It also sticks out past the right edge of the settings cards, so it does not line up with them.  
  Seen on a phone, normal text, day, Newsprint theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-31/06-settings.jpg)
- **Small detail** - The Daily, a screen or two down. The World Edition cover thumbnail is dark gray on a dark gray panel, so it barely stands out. Its small 'WORLD EDITION' label is hard to see.  
  Seen on a small phone, normal text, night, Black & White theme, Smoother scrolling on, only one site. [Photograph](nights/2026-12-31/07-daily-lower.jpg)
- **Small detail** - The Daily, at the top. The Today / This week tabs are not evenly spaced. 'Today' sits close to the left with its underline, while 'This week' is pushed toward the middle, so the row looks lopsided and the underline is shorter than the tab area.  
  Seen on the unfolded Fold, text at 130%, night, High Contrast theme, Smoother scrolling off, no sites yet. [Photograph](nights/2026-12-31/08-daily.jpg)
- **Small detail** - Settings. In the Look preview card, the miniature cover thumbnail has a stray 'Cy' fragment of a card sticking out on the left edge, and its tiny text ('Your top') is cramped and unreadable.  
  Seen on the unfolded Fold, text at 130%, night, High Contrast theme, Smoother scrolling off, no sites yet. [Photograph](nights/2026-12-31/08-settings.jpg)

## Wednesday, December 30 - app 1.519

- **Looks wrong** - The Daily, a screen or two down. The long headline card has a ragged, uneven line break: the third line, "its timetable for the third time", stops well short of the others, leaving a gap before "this year, and what riders...". The card's top edge also sits right under the tabs and cuts off the small site label above the headline.  
  Seen on a phone, normal text, night, High Contrast theme, Smoother scrolling on. [Photograph](nights/2026-12-30/03-daily-lower.jpg)
- **Small detail** - The Daily, a screen or two down. Near the top of the list, the tab underline and the first card's summary text run into each other. The check mark on that card also sits on the divider line beneath the text, so it looks misplaced.  
  Seen on a small phone, text at 115%, day, Newsprint theme, Smoother scrolling on. [Photograph](nights/2026-12-30/01-daily-lower.jpg)
- **Small detail** - The Daily, a screen or two down. On the left column, the first story card (COURIER) starts immediately under the Today/This week tabs with almost no gap, so its label looks jammed against the tab underline.  
  Seen on the unfolded Fold, normal text, day, Black & White theme, Smoother scrolling off. [Photograph](nights/2026-12-30/02-daily-lower.jpg)
- **Small detail** - Settings. The Cypress and Sepia Rosewood theme preview thumbnails show colored previews (cream, teal, brown) that clash with the Black & White theme, but they are theme previews, so this is probably fine. The close (X) button at the top right is boxed with a heavy outline and sits tight against the screen corner, looking cramped.  
  Seen on the unfolded Fold, normal text, day, Black & White theme, Smoother scrolling off. [Photograph](nights/2026-12-30/02-settings.jpg)
- **Small detail** - The Daily, a screen or two down. The "World Edition" issue card has a flat gray cover box with only tiny text, and the "Open the issue" label sits in a small dark box pushed against the card's bottom-right corner, so it looks cramped and misaligned.  
  Seen on a phone, normal text, night, High Contrast theme, Smoother scrolling on. [Photograph](nights/2026-12-30/03-daily-lower.jpg)
- **Small detail** - A story, first page. The story picture runs almost to the screen edges, so its left and right margins are narrower than the text margins above it. The headline and summary sit slightly inset compared with the picture.  
  Seen on a small phone, text at 130%, night, Sepia Rosewood theme, Smoother scrolling off. [Photograph](nights/2026-12-30/04-story.jpg)
- **Small detail** - Settings. The round close (X) button at the top right is circled by a large ring that nearly touches the screen edge, and it sits higher than the 'Settings' title. It looks slightly off-balance next to the title.  
  Seen on a small phone, text at 130%, night, Sepia Rosewood theme, Smoother scrolling off. [Photograph](nights/2026-12-30/04-settings.jpg)
- **Small detail** - Settings. The round close (X) button at the top right is pushed against the screen edge, and its circle looks clipped on the right side.  
  Seen on the unfolded Fold, text at 115%, day, Cypress theme, Smoother scrolling on. [Photograph](nights/2026-12-30/05-settings.jpg)
- **Small detail** - The Daily, at the top. On the cover, the '38 READY OFFLINE NO. 365' label wraps onto two lines, while the neighbouring 'FROM 15 SITES' label has one line. The two boxes look unbalanced, with the left one's text sitting at the top and leaving a gap beneath.  
  Seen on a phone, normal text, day, Newsprint theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-30/06-daily.jpg)
- **Small detail** - Settings. The round close (×) button at the top right is pushed against the top and right edges of the screen. Its circle nearly touches the edge and sits higher than the 'Settings' title, so it looks misaligned.  
  Seen on a phone, normal text, day, Newsprint theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-30/06-settings.jpg)
- **Small detail** - All Stories. The big headline breaks unevenly. Its third line, "its Timetable for the third time", stops short and leaves a ragged gap before the next line, so the line breaks look uneven.  
  Seen on a small phone, normal text, night, Black & White theme, Smoother scrolling on, only one site. [Photograph](nights/2026-12-30/07-all.jpg)

## Tuesday, December 29 - app 1.518

- **Looks wrong** - The Daily, at the top. In the left Daily cover card, the gold-bordered "10 stories, then 30 more / 21 min for the 10" box is cramped. The text wraps awkwardly beside the small spinner circle and the chevron, and the "Read 5 min" button sits tight under it.  
  Seen on the unfolded Fold, text at 130%, night, Cypress theme, Smoother scrolling on. [Photograph](nights/2026-12-29/03-daily.jpg)
- **Looks wrong** - The Daily, a screen or two down. At the top of the left list, the "VOL. 26 / 01 / NO. 363" line is sliced off by the tabs bar above it. The "01" is half hidden, so the header looks clipped.  
  Seen on the unfolded Fold, text at 130%, night, Cypress theme, Smoother scrolling on. [Photograph](nights/2026-12-29/03-daily-lower.jpg)
- **Small detail** - All Stories. The chip row at the top has "Deep" cut off at the right edge. This is a sideways-sliding row, so it is fine by design, and nothing else on this screen is wrong.  
  Seen on a phone, normal text, day, High Contrast theme, Smoother scrolling on. [Photograph](nights/2026-12-29/01-all.jpg)
- **Small detail** - The Daily, a screen or two down. In the 'Beyond your sites' card, the second item's '25 outlets' label sits on the same line as the end of the headline, right after 'Hasina return bid'. The first item puts its '27 outlets' label on its own line, so the two are inconsistent.  
  Seen on a small phone, normal text, day, Sepia Rosewood theme, Smoother scrolling off. [Photograph](nights/2026-12-29/02-daily-lower.jpg)
- **Small detail** - Settings. In the Look preview, the stacked cover thumbnail shows a clipped, overlapping "CYPF" title that runs off the edge of its card.  
  Seen on the unfolded Fold, text at 130%, night, Cypress theme, Smoother scrolling on. [Photograph](nights/2026-12-29/03-settings.jpg)
- **Small detail** - The Daily, at the top. The Daily cover's 'NO. 363' sits directly under '38 READY OFFLINE' inside the same ruled box. It looks like one wrapped line rather than its own item, unlike the other ruled boxes.  
  Seen on a phone, text at 115%, night, Newsprint theme, Smoother scrolling off. [Photograph](nights/2026-12-29/04-daily.jpg)
- **Small detail** - All Stories. The first story card in the 'Last hour' list has a grey, washed-out background that looks different from the dark page around it. The faint 'H' on the right is very dim.  
  Seen on a phone, text at 115%, night, Newsprint theme, Smoother scrolling off. [Photograph](nights/2026-12-29/04-all.jpg)
- **Small detail** - A story in Arabic, which reads from right to left. The Arabic headline's three lines are not evenly aligned at the right edge. The second line sits slightly differently from the first and third, so the right margin looks ragged.  
  Seen on a small phone, normal text, day, Black & White theme, Smoother scrolling on. [Photograph](nights/2026-12-29/05-arabic.jpg)
- **Small detail** - The Daily, a screen or two down. The top of the first card on the left is cut off under the tab bar, so the small site label (COURIER) is half hidden.  
  Seen on the unfolded Fold, normal text, day, High Contrast theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-29/06-daily-lower.jpg)
- **Small detail** - A story opened with no connection. The grey 'Offline · showing downloaded stories' label sits off to the left under the header instead of being centered or full width, and it crowds the divider line right under it.  
  Seen on the unfolded Fold, normal text, day, High Contrast theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-29/06-story.jpg)
- **Small detail** - Settings. The 'CYPRESS' cover thumbnail in the preview is cut off at the right edge, so the title reads 'CYPRE'.  
  Seen on the unfolded Fold, normal text, day, High Contrast theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-29/06-settings.jpg)
- **Small detail** - The Daily, a screen or two down. The check marks at the right of the story rows sit in a different place from the text above them. They are small and low in contrast, so they are easy to miss.  
  Seen on a phone, text at 130%, night, Sepia Rosewood theme, Smoother scrolling on, only one site. [Photograph](nights/2026-12-29/07-daily-lower.jpg)
- **Small detail** - All Stories. The first card in the 'Last hour' row at the bottom is cut off, and its 'HARBOR' label is partly hidden. The second card is also cut off. This is a normal scroll crop and only a minor issue.  
  Seen on a phone, text at 130%, night, Sepia Rosewood theme, Smoother scrolling on, only one site. [Photograph](nights/2026-12-29/07-all.jpg)

## Monday, December 28 - app 1.517

- **Looks wrong** - All Stories. At the bottom of the list, the 'Last hour' heading is cut off, and the label and round button beside it are squeezed together and partly overlap. The row looks jumbled just above the bottom bar.  
  Seen on a small phone, normal text, night, Cypress theme, Smoother scrolling off. [Photograph](nights/2026-12-28/04-all.jpg)
- **Small detail** - Search, looking for "council". The bold "You read this Dec 28" label on the first result is much heavier than the faint "9 hr ago" on the second, and it crowds the site name on its line. The two result headers don't match.  
  Seen on a small phone, text at 130%, day, Black & White theme, Smoother scrolling on. [Photograph](nights/2026-12-28/01-search.jpg)
- **Small detail** - A story in Arabic, which reads from right to left. The Arabic story's byline and date line sits right-aligned, but the "1 OF 3" page indicator and the top bar stay in left-to-right order. The headline's tight line spacing also makes the dots and marks of the letters nearly touch the line above.  
  Seen on a small phone, text at 130%, day, Black & White theme, Smoother scrolling on. [Photograph](nights/2026-12-28/01-arabic.jpg)
- **Small detail** - The Daily, a screen or two down. At the top of the scrolling list, a line of text is sliced in half and half-hidden under the tab bar, leaving a cut-off ghost of letters above 'some of them on several sites.'  
  Seen on the unfolded Fold, text at 115%, day, High Contrast theme, Smoother scrolling off. [Photograph](nights/2026-12-28/02-daily-lower.jpg)
- **Small detail** - Settings. The selected Black & White theme tile has a gold outline. Gold is an accent from a different color theme and does not fit the black-and-white High Contrast look.  
  Seen on the unfolded Fold, text at 115%, day, High Contrast theme, Smoother scrolling off. [Photograph](nights/2026-12-28/02-settings.jpg)
- **Small detail** - The Daily, at the top. The Daily cover picture runs right up to the gold frame on both sides and has no inner margin, unlike the text below it, so it looks slightly cramped against the border.  
  Seen on a small phone, normal text, night, Cypress theme, Smoother scrolling off. [Photograph](nights/2026-12-28/04-daily.jpg)
- **Small detail** - The Daily, at the top. In the dark Daily cover, the play card's line "10 stories, then 30 more" wraps awkwardly, leaving the word "more" alone on its own line. The card looks cramped next to the small chevron.  
  Seen on the unfolded Fold, text at 130%, day, Newsprint theme, Smoother scrolling on. [Photograph](nights/2026-12-28/05-daily.jpg)
- **Small detail** - All Stories. The "Mark read" label and its round button sit low and crowded beside the large "Last hour" heading, so they are not lined up with it.  
  Seen on the unfolded Fold, text at 130%, day, Newsprint theme, Smoother scrolling on. [Photograph](nights/2026-12-28/05-all.jpg)
- **Small detail** - A story, first page. In the left column, the "IN BRIEF" label and the italic "The short ones" title sit at different heights, so they look misaligned.  
  Seen on the unfolded Fold, text at 130%, day, Newsprint theme, Smoother scrolling on. [Photograph](nights/2026-12-28/05-story.jpg)
- **Small detail** - A story opened with no connection. The large first letter "O" of the article is set apart from the rest of the first word, so it reads as "O fficials" with a visible gap. The drop cap is also taller than the two lines beside it and is not neatly aligned with them.  
  Seen on a phone, text at 115%, day, Black & White theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-28/06-story.jpg)
- **Small detail** - The Daily, a screen or two down. The 'The Front Page' heading is cut off by the tab bar at the top, with only the bottom edge of its letters showing.  
  Seen on a small phone, normal text, night, High Contrast theme, Smoother scrolling on, only one site. [Photograph](nights/2026-12-28/07-daily-lower.jpg)
- **Small detail** - All Stories. The 'For you' chip sits with uneven spacing: there is a wider gap before it than between the other chips, so the row looks slightly misaligned.  
  Seen on a small phone, normal text, night, High Contrast theme, Smoother scrolling on, only one site. [Photograph](nights/2026-12-28/07-all.jpg)

## Sunday, December 27 - app 1.516

- **Looks wrong** - The Daily, at the top. The Daily cover's two headline columns (Harbor and Ledger) are narrow and ragged at this text size, and the 'Read 5 min' and 'Play top 10' buttons are cramped. The progress text also sits tight against the box edge.  
  Seen on the unfolded Fold, text at 115%, day, High Contrast theme, Smoother scrolling off. [Photograph](nights/2026-12-27/02-daily.jpg)
- **Looks wrong** - The Daily, at the top. In the dark Daily cover, the "10 stories, then 30 more" card has its text wrapping awkwardly. The "more" sits alone on its own line, and the tiny chevron floats at the right edge, away from the text.  
  Seen on the unfolded Fold, text at 130%, day, Newsprint theme, Smoother scrolling on. [Photograph](nights/2026-12-27/05-daily.jpg)
- **Small detail** - Search, looking for "council". The search box's thick outline is crowded next to the menu icon and the search icon. The box ends well short of the right edge, leaving it misaligned with the other content.  
  Seen on the unfolded Fold, text at 115%, day, High Contrast theme, Smoother scrolling off. [Photograph](nights/2026-12-27/02-search.jpg)
- **Small detail** - A comic strip opened (one picture and a caption; there is no article). The right-hand story pane has a light gray background, while the left list and the rest of the High Contrast theme are plain white. It reads as a slightly different theme.  
  Seen on the unfolded Fold, text at 115%, day, High Contrast theme, Smoother scrolling off. [Photograph](nights/2026-12-27/02-comic.jpg)
- **Small detail** - The Daily, at the top. The cover photo is not centered in its frame. It is flush to the left and right edges of the orange border, and its bottom fades into the green with no clear edge, so the picture area looks loosely framed.  
  Seen on a phone, normal text, night, Sepia Rosewood theme, Smoother scrolling on. [Photograph](nights/2026-12-27/03-daily.jpg)
- **Small detail** - A comic strip opened (one picture and a caption; there is no article). Under the comic picture and its one-line caption, the page is a large empty dark area. This is probably just because the strip has no article text, so it is only a minor flaw.  
  Seen on a phone, normal text, night, Sepia Rosewood theme, Smoother scrolling on. [Photograph](nights/2026-12-27/03-comic.jpg)
- **Small detail** - The Daily, a screen or two down. At the top of the scrolled Daily page, a dark blue-grey button shape is cut off just under the tab bar, so only a sliver shows next to "Open the issue".  
  Seen on a small phone, normal text, night, Cypress theme, Smoother scrolling off. [Photograph](nights/2026-12-27/04-daily-lower.jpg)
- **Small detail** - All Stories. The comic picture in the cover card at the top has a hard light edge and looks cropped with no breathing room, but nothing is clearly broken. The only clear flaw is the row of chips just above the picture, where the last chip "Sc" is cut off with no fade.  
  Seen on a small phone, normal text, night, Cypress theme, Smoother scrolling off. [Photograph](nights/2026-12-27/04-all.jpg)
- **Small detail** - A story, first page. The page tab labelled "All Stories" in the left column wraps onto two lines in the top bar and looks cramped next to the icons.  
  Seen on the unfolded Fold, text at 130%, day, Newsprint theme, Smoother scrolling on. [Photograph](nights/2026-12-27/05-story.jpg)
- **Small detail** - The Daily, a screen or two down. The first story at the top is cut off under the Today / This week tabs, so only the bottom of its headline shows. The cut line also sits at an odd spot beneath the tab underline.  
  Seen on a phone, text at 115%, day, Black & White theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-27/06-daily-lower.jpg)
- **Small detail** - A story opened with no connection. The drop cap "O" in the first paragraph is not lined up with the text beside it. It looks detached and leaves the word "Officials" split into "O" and "fficials".  
  Seen on a phone, text at 115%, day, Black & White theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-27/06-story.jpg)
- **Small detail** - The Daily, a screen or two down. The small square marker before 'HARBOR' on the second card is dark grey, and the site name beside it is dim grey on black. The label is hard to read compared with the first card's bright label.  
  Seen on a small phone, normal text, night, High Contrast theme, Smoother scrolling on, only one site. [Photograph](nights/2026-12-27/07-daily-lower.jpg)
- **Small detail** - All Stories. The 'Quick reads' chip at the right edge is clipped and fades out. This is a sliding row, so it is acceptable, but the text is very close to the edge.  
  Seen on a small phone, normal text, night, High Contrast theme, Smoother scrolling on, only one site. [Photograph](nights/2026-12-27/07-all.jpg)

## Saturday, December 26 - app 1.512

- **Looks wrong** - The Daily, a screen or two down. The header and tab area is translucent, so blurred shapes and the faint 'Open the issue' text show through behind 'The Daily' and the Today tab. The card text above the tab underline is also cut off mid-line.  
  Seen on a small phone, normal text, day, Cypress theme, Smoother scrolling off. [Photograph](nights/2026-12-26/02-daily-lower.jpg)
- **Looks wrong** - The Daily, at the top. On the Daily cover, the small text under the CyPress title ("FROM 15 SITES", "38 READY OFFLINE NO. 360", and the date line) sits directly on the busy building photo. The date line is hard to read, and the rule lines cut through the text block.  
  Seen on the unfolded Fold, normal text, night, Newsprint theme, Smoother scrolling on. [Photograph](nights/2026-12-26/03-daily.jpg)
- **Looks wrong** - The Daily, a screen or two down. In the first story, the long headline breaks unevenly. The third line is short and the fourth is wide, so the right edge looks ragged and the wrapping looks off next to the other cards.  
  Seen on a phone, normal text, night, Cypress theme, Smoother scrolling on, only one site. [Photograph](nights/2026-12-26/07-daily-lower.jpg)
- **Small detail** - All Stories. The first card under 'Last hour' sits partly behind the bottom bar, and its bottom edge looks clipped. This could be ordinary scroll overlap, so it is only a minor concern.  
  Seen on a phone, text at 115%, day, Sepia Rosewood theme, Smoother scrolling on. [Photograph](nights/2026-12-26/01-all.jpg)
- **Small detail** - A story in Arabic, which reads from right to left. In the Arabic story the top bar (Back, site name, Listen/Text/More) stays in left-to-right order, and the paragraph mark below the text sits in the middle instead of at the right edge where the text starts.  
  Seen on a phone, text at 115%, day, Sepia Rosewood theme, Smoother scrolling on. [Photograph](nights/2026-12-26/01-arabic.jpg)
- **Small detail** - A comic strip opened (one picture and a caption; there is no article). The comic page has a cool grey-green background that doesn't match the warm cream used on the header, the bottom bar and the other screens. It looks like a different theme.  
  Seen on a small phone, normal text, day, Cypress theme, Smoother scrolling off. [Photograph](nights/2026-12-26/02-comic.jpg)
- **Small detail** - Settings. The "Green top bar" switch on the right is drawn as a square box with a round knob. It is dim and does not look like a normal switch, so it is hard to tell whether it is on or off.  
  Seen on the unfolded Fold, normal text, night, Newsprint theme, Smoother scrolling on. [Photograph](nights/2026-12-26/03-settings.jpg)
- **Small detail** - All Stories. The cover story's headline "Coffee" and the card below it are fine, but the "Mark read" text sits right beside the small dropdown box and is not aligned with the "Last hour" heading baseline, so it looks slightly off.  
  Seen on a phone, text at 130%, night, Black & White theme, Smoother scrolling off. [Photograph](nights/2026-12-26/04-all.jpg)
- **Small detail** - A story in Arabic, which reads from right to left. In the byline row, the English time 'Today, 3:02 AM' sits to the left of the Arabic author name. The row is crowded and the two bits of text sit unevenly in a right-to-left layout.  
  Seen on a small phone, text at 115%, day, High Contrast theme, Smoother scrolling on. [Photograph](nights/2026-12-26/05-arabic.jpg)
- **Small detail** - A story opened with no connection. The story's top bar and progress strip are teal-green, which does not match the Sepia Rosewood theme. The list pane on the left shows a different accent color.  
  Seen on the unfolded Fold, normal text, day, Sepia Rosewood theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-26/06-story.jpg)
- **Small detail** - Settings. The close (X) button at the top right is pressed against the screen edge and partly cut off by its focus ring. It sits much tighter to the edge than the other content.  
  Seen on the unfolded Fold, normal text, day, Sepia Rosewood theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-26/06-settings.jpg)
- **Small detail** - The Daily, a screen or two down. Under the top bar, the small "5 stories" label is cut off by the header edge and sits crowded against the "Next up" heading.  
  Seen on a phone, normal text, night, Cypress theme, Smoother scrolling on, only one site. [Photograph](nights/2026-12-26/07-daily-lower.jpg)
- **Small detail** - All Stories. In the "Last hour" pair of cards, the two cards are not aligned. The left card's headline starts at the top, while the right card's "Rain" title sits low, so the two HARBOR labels are at different heights.  
  Seen on a phone, normal text, night, Cypress theme, Smoother scrolling on, only one site. [Photograph](nights/2026-12-26/07-all.jpg)
- **Small detail** - Settings. The word "Settings" in the heading looks clipped along its bottom edge: the descender of the "g" is cut off. The title also sits very close to the top of the screen.  
  Seen on a small phone, text at 130%, night, Newsprint theme, Smoother scrolling off, no sites yet. [Photograph](nights/2026-12-26/08-settings.jpg)

## Friday, December 25 - app 1.509

- **Looks wrong** - Settings. The Look row's subtitle is cut off with "Clean…", and the Downloads & offline row is also clipped at the bottom, so those rows cannot be read in full.  
  Seen on the unfolded Fold, text at 130%, day, Sepia Rosewood theme, Smoother scrolling off. [Photograph](nights/2026-12-25/02-settings.jpg)
- **Looks wrong** - The Daily, at the top. The date line 'FRIDAY EVENING DECEMBER 25' on the cover is thin, light gray text over a bright, busy part of the picture, so it is hard to read.  
  Seen on a small phone, normal text, night, Newsprint theme, Smoother scrolling off. [Photograph](nights/2026-12-25/04-daily.jpg)
- **Looks wrong** - A story in Arabic, which reads from right to left. The story's picture is squashed into a thin wide strip, so the combine harvester and barn look cropped and distorted compared with the same picture elsewhere.  
  Seen on the unfolded Fold, normal text, day, Black & White theme, Smoother scrolling on. [Photograph](nights/2026-12-25/05-arabic.jpg)
- **Looks wrong** - All Stories. The site banner for Harbor is bright purple stripes, which clashes with the dark rosewood and sepia colors used everywhere else on the screen. It looks like it belongs to a different theme.  
  Seen on a small phone, text at 115%, night, Sepia Rosewood theme, Smoother scrolling on, only one site. [Photograph](nights/2026-12-25/07-all.jpg)
- **Small detail** - The Daily, a screen or two down. The summary text in the 'Team wins' card is light gray on a light gray background. It is much fainter than the other text on this high-contrast screen and is hard to read.  
  Seen on a small phone, normal text, day, High Contrast theme, Smoother scrolling on. [Photograph](nights/2026-12-25/01-daily-lower.jpg)
- **Small detail** - All Stories. The 'Deadline' headline under the cover picture is small and sits in a large gap above the divider line. The cover story headline looks weak next to the large picture.  
  Seen on a small phone, normal text, day, High Contrast theme, Smoother scrolling on. [Photograph](nights/2026-12-25/01-all.jpg)
- **Small detail** - The Daily, at the top. In the Daily cover's card at the bottom left, the small chevron at the right edge of the "10 stories, then 30 more" box is tiny and pushed against the border, so it is hard to see and tap.  
  Seen on the unfolded Fold, text at 130%, day, Sepia Rosewood theme, Smoother scrolling off. [Photograph](nights/2026-12-25/02-daily.jpg)
- **Small detail** - Settings. The preview thumbnail of the Daily cover shows a dark blue and orange look that does not match the Sepia Rosewood theme around it. Its tiny text is also too small to read.  
  Seen on the unfolded Fold, text at 130%, day, Sepia Rosewood theme, Smoother scrolling off. [Photograph](nights/2026-12-25/02-settings.jpg)
- **Small detail** - A comic strip opened (one picture and a caption; there is no article). The comic picture is placed in a wide box and the colored dot beside the "Panels" name looks muddy brown, but nothing else is wrong here. The page is fine.  
  Seen on a phone, text at 115%, night, Cypress theme, Smoother scrolling on. [Photograph](nights/2026-12-25/03-comic.jpg)
- **Small detail** - A story, first page. In the story text, the large drop-cap "O" sits apart from the rest of the first word, so it reads as "O fficials" with a visible gap.  
  Seen on the unfolded Fold, normal text, day, Black & White theme, Smoother scrolling on. [Photograph](nights/2026-12-25/05-story.jpg)
- **Small detail** - The Daily, a screen or two down. The first card (Museum reopens) has no dot before its site name and its "+13 more sites" line is indented a little differently from the other cards. The headline and summary also look squeezed and wrap early, leaving a gap on the right, so this card does not line up with the cards below it.  
  Seen on a phone, text at 130%, day, High Contrast theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-25/06-daily-lower.jpg)
- **Small detail** - A story opened with no connection. The first paragraph has a large drop cap "O" that is not aligned with the text beside it. It leaves a visible gap and uneven lines compared to the paragraph below.  
  Seen on a phone, text at 130%, day, High Contrast theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-25/06-story.jpg)
- **Small detail** - Search, looking for "council". The "Offline" banner is jammed directly under the search box and nearly touches its bottom border. It is also not centered under the box, so the header looks cramped.  
  Seen on a phone, text at 130%, day, High Contrast theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-25/06-search.jpg)

---
Tonight's photographs, all of them: [nights/2026-12-31](nights/2026-12-31). The situations change every night, so a fault can come and go with the screen, text size or theme it needs.
