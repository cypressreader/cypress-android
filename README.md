# CyPress Reader: the app's own check-up

Every night the app is opened in eight awkward situations (small screens, larger text, night, different themes, "Smoother scrolling" on and off, one site, no sites, no connection), every main screen is photographed, and the photographs are looked over for anything broken or ugly. This page is the last seven nights. It only reports; nothing is changed in the app.

## 3 tests of 214 failed last night

- **pdf_layout**: stopped with code 1  
  Changed since it last passed: Search results fit their column on an open Fold; picture rows are evened after a quiet update; eight nightly tests put right; Member pages and pages with no title leave the Google News lists [skip ci]
- **keep_redraw**: FAIL 412 the held cover is brought up to date once it is out of view, and the page does not move {"freed":true,"moved":24.453125,"top":2636}  
  It has not passed on this page yet.
- **pdf_overhaul**: stopped with code 1  
  Changed since it last passed: Search results fit their column on an open Fold; picture rows are evened after a quiet update; eight nightly tests put right; Member pages and pages with no title leave the Google News lists [skip ci]

**The week so far:** 7 nights checked, 414 screens photographed. **0 broken, 17 that look wrong, 76 small details**. Looking at the photographs has cost about $1.70 this week.

## Friday, December 25 - app 1.509

- **Looks wrong** - A story in Arabic, which reads from right to left. The picture above the Arabic story is squashed into a thin wide strip and cropped, so the barn and harvester are cut off and look distorted compared with the other screens.  
  Seen on the unfolded Fold, normal text, day, Black & White theme, Smoother scrolling on. [Photograph](nights/2026-12-25/05-arabic.jpg)
- **Looks wrong** - All Stories. The 'Harbor' banner at the top of the story card is bright purple and does not match the warm rosewood and sepia colours used everywhere else, so it looks like it belongs to a different theme.  
  Seen on a small phone, text at 115%, night, Sepia Rosewood theme, Smoother scrolling on, only one site. [Photograph](nights/2026-12-25/07-all.jpg)
- **Small detail** - The Daily, a screen or two down. The first card (Courier) has its '+13 more sites' line indented slightly to the right of the other text in the card. The second card's equivalent text sits on the same line as the time and is not indented, so the two cards are inconsistent.  
  Seen on a small phone, normal text, day, High Contrast theme, Smoother scrolling on. [Photograph](nights/2026-12-25/01-daily-lower.jpg)
- **Small detail** - The Daily, a screen or two down. The summary text in the 'Team wins' card is light gray on an off-white background, so it looks faint and is harder to read than the other text.  
  Seen on a small phone, normal text, day, High Contrast theme, Smoother scrolling on. [Photograph](nights/2026-12-25/01-daily-lower.jpg)
- **Small detail** - The Daily, at the top. In the Daily cover's card at the bottom left, the small expand chevron sits at the far right edge, tiny and half cut off by the card border. It looks cramped and hard to tap.  
  Seen on the unfolded Fold, text at 130%, day, Sepia Rosewood theme, Smoother scrolling off. [Photograph](nights/2026-12-25/02-daily.jpg)
- **Small detail** - Settings. The preview thumbnail in the Look panel is drawn in a dark navy/orange theme. This clashes with the Sepia Rosewood light theme chosen around it.  
  Seen on the unfolded Fold, text at 130%, day, Sepia Rosewood theme, Smoother scrolling off. [Photograph](nights/2026-12-25/02-settings.jpg)
- **Small detail** - The Daily, at the top. The Daily cover's picture is cropped tight to the card edges with no inner margin. The gold frame leaves the image looking squeezed against the border, but it is readable.  
  Seen on a phone, text at 115%, night, Cypress theme, Smoother scrolling on. [Photograph](nights/2026-12-25/03-daily.jpg)
- **Small detail** - All Stories. The row of story filters (Sections, For you, Top stories, Quick reads) has a last chip cut off at the right edge, which is allowed. The headline 'Coffee' under the cover picture is also set noticeably smaller than other headlines, so the cover story looks underplayed.  
  Seen on a phone, text at 115%, night, Cypress theme, Smoother scrolling on. [Photograph](nights/2026-12-25/03-all.jpg)
- **Small detail** - The Daily, at the top. The date line 'FRIDAY EVENING DECEMBER 25' on the Daily cover is thin, grey and sits on a busy part of the picture. It is hard to read, though still legible.  
  Seen on a small phone, normal text, night, Newsprint theme, Smoother scrolling off. [Photograph](nights/2026-12-25/04-daily.jpg)
- **Small detail** - A story, first page. The big first letter "O" of the story is drawn as a drop cap that is taller than the lines beside it. It leaves the first line looking separated from the word "fficials", so the word reads as broken.  
  Seen on the unfolded Fold, normal text, day, Black & White theme, Smoother scrolling on. [Photograph](nights/2026-12-25/05-story.jpg)
- **Small detail** - Settings. The two switches at the bottom (High contrast, Green top bar) are grey blocks and it is not clear whether they are on or off. The right-hand Theme card and the wide Settings layout also look slightly cramped.  
  Seen on the unfolded Fold, normal text, day, Black & White theme, Smoother scrolling on. [Photograph](nights/2026-12-25/05-settings.jpg)
- **Small detail** - The Daily, a screen or two down. The first card's "+13 more sites" line is indented a little to the right of the time and read-length line above it, so the two lines don't line up on the left.  
  Seen on a phone, text at 130%, day, High Contrast theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-25/06-daily-lower.jpg)
- **Small detail** - The Daily, a screen or two down. The first card (Courier, Museum reopens) has no square marker before the site name, unlike the cards under it. Its headline is also set in a lighter, condensed style, so it looks different from the other cards.  
  Seen on a phone, text at 130%, day, High Contrast theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-25/06-daily-lower.jpg)
- **Small detail** - Search, looking for "council". The "Offline" label is squeezed right under the search box and almost touches its bottom edge. It is also not lined up with the search field.  
  Seen on a phone, text at 130%, day, High Contrast theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-25/06-search.jpg)
- **Small detail** - Settings. In the Settings list, the "Sites & backup" and "Downloads & offline" rows have text close to the arrows, and the "Cypress theme · No sites" heading wraps awkwardly onto two lines. This is minor and still readable.  
  Seen on the unfolded Fold, normal text, night, Cypress theme, Smoother scrolling off, no sites yet. [Photograph](nights/2026-12-25/08-settings.jpg)

## Thursday, December 24 - app 1.507

- **Looks wrong** - Settings. In the Newsprint theme thumbnail under Paper, the word "Today" is too big for its small preview card and breaks onto two lines, leaving a stray "y" below, while the other thumbnails show it on one line.  
  Seen on the unfolded Fold, text at 130%, day, Sepia Rosewood theme, Smoother scrolling off. [Photograph](nights/2026-12-24/02-settings.jpg)
- **Looks wrong** - The Daily, at the top. On the Daily cover, the red 'THURSDAY EVENING' line is faint and low in contrast against the busy lighthouse picture, and it is cramped against the 'DECEMBER 24' line beneath it, so it is hard to read.  
  Seen on a small phone, normal text, night, Newsprint theme, Smoother scrolling off. [Photograph](nights/2026-12-24/04-daily.jpg)
- **Looks wrong** - A story in Arabic, which reads from right to left. The picture in the Arabic story is squashed into a short, wide strip. The tower is cropped at the top and the image looks distorted compared with the same picture elsewhere.  
  Seen on the unfolded Fold, normal text, day, Black & White theme, Smoother scrolling on. [Photograph](nights/2026-12-24/05-arabic.jpg)
- **Looks wrong** - Search, looking for "council". The black 'Offline · showing saved stories' label sits tight against the bottom edge of the search box and touches it. It looks crammed rather than placed below the field.  
  Seen on a phone, text at 130%, day, High Contrast theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-24/06-search.jpg)
- **Looks wrong** - All Stories. The 'Harbor' banner at the top of the cover story is bright lavender-purple, which clashes with the warm rosewood palette used everywhere else and looks like it belongs to a different color theme.  
  Seen on a small phone, text at 115%, night, Sepia Rosewood theme, Smoother scrolling on, only one site. [Photograph](nights/2026-12-24/07-all.jpg)
- **Small detail** - A comic strip opened (one picture and a caption; there is no article). The comic page background is a gray tone, while the header and the bottom page bar are white. The strip shows a visible band of different color behind the content.  
  Seen on a small phone, normal text, day, High Contrast theme, Smoother scrolling on. [Photograph](nights/2026-12-24/01-comic.jpg)
- **Small detail** - Settings. The round close (X) button at the top right sits very close to the screen edge, and its outline ring is partly clipped.  
  Seen on the unfolded Fold, text at 130%, day, Sepia Rosewood theme, Smoother scrolling off. [Photograph](nights/2026-12-24/02-settings.jpg)
- **Small detail** - The Daily, a screen or two down. The first story card sits directly under the Today/This week tabs, so the "SIGNAL" label touches the tab underline and has no breathing room at the top.  
  Seen on a phone, text at 115%, night, Cypress theme, Smoother scrolling on. [Photograph](nights/2026-12-24/03-daily-lower.jpg)
- **Small detail** - Search, looking for "council". The two result cards have different looks. The first has a lighter grey fill and the second has a dark fill with dimmer text, so they look like they come from different styles.  
  Seen on a small phone, normal text, night, Newsprint theme, Smoother scrolling off. [Photograph](nights/2026-12-24/04-search.jpg)
- **Small detail** - A story in Arabic, which reads from right to left. The Arabic story's text is right-aligned, but the byline ("By" with the author name) and the date sit awkwardly in the line. The English "By" is not mirrored cleanly with the Arabic text.  
  Seen on the unfolded Fold, normal text, day, Black & White theme, Smoother scrolling on. [Photograph](nights/2026-12-24/05-arabic.jpg)
- **Small detail** - Settings. The Black & White theme card is outlined in a gold or yellow color, which does not belong to a black-and-white theme.  
  Seen on the unfolded Fold, normal text, day, Black & White theme, Smoother scrolling on. [Photograph](nights/2026-12-24/05-settings.jpg)
- **Small detail** - All Stories. The 'Mark read' text next to the 'Last hour' heading has no visible button edge, while the arrow beside it has one. The two controls look mismatched, and the heading and 'Mark read' sit at different heights.  
  Seen on a phone, text at 130%, day, High Contrast theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-24/06-all.jpg)

## Wednesday, December 23 - app 1.506

- **Looks wrong** - A story in Arabic, which reads from right to left. The story picture is squashed into a short, wide strip, so the doorway and columns look flattened and distorted compared with the same picture elsewhere.  
  Seen on the unfolded Fold, text at 115%, day, Black & White theme, Smoother scrolling on. [Photograph](nights/2026-12-23/01-arabic.jpg)
- **Looks wrong** - Settings. In the theme picker, the small preview word "Today" wraps in the Newsprint and Black & White tiles, so it breaks as "Toda" and "y" on two lines and spills past the little preview box.  
  Seen on the unfolded Fold, text at 130%, night, Cypress theme, Smoother scrolling off. [Photograph](nights/2026-12-23/04-settings.jpg)
- **Looks wrong** - The Daily, at the top. On the dark cover, the red-orange 'WEDNESDAY EVENING' line sits right on top of the busy picture and is hard to read. It is also crammed against the 'DECEMBER 23' line below it with almost no gap.  
  Seen on a phone, text at 115%, day, Newsprint theme, Smoother scrolling on. [Photograph](nights/2026-12-23/05-daily.jpg)
- **Small detail** - The Daily, at the top. In the dark cover's 'After dinner' column the headline 'Q&A: the engineer who rebuil…' is cut off after three lines while its neighbor is shown in full, so the two columns look uneven.  
  Seen on the unfolded Fold, text at 115%, day, Black & White theme, Smoother scrolling on. [Photograph](nights/2026-12-23/01-daily.jpg)
- **Small detail** - A story, first page. The first paragraph's large drop cap 'O' is a mismatch with the text beside it: it sits apart from 'fficials', leaving a visible gap in the first word.  
  Seen on the unfolded Fold, text at 115%, day, Black & White theme, Smoother scrolling on. [Photograph](nights/2026-12-23/01-story.jpg)
- **Small detail** - A story in Arabic, which reads from right to left. The byline mixes a Latin 'BY' in small caps with the Arabic name and a left-to-right date, so the line is oddly ordered and misaligned for right-to-left reading.  
  Seen on the unfolded Fold, text at 115%, day, Black & White theme, Smoother scrolling on. [Photograph](nights/2026-12-23/01-arabic.jpg)
- **Small detail** - All Stories. The row of 'Council 17', 'Rain 17' and 'Schools 17' chips sits very close under the line, and the 'DEVELOPING' label is crowded against the first chip. The spacing looks tight compared with the rest of the screen.  
  Seen on a phone, normal text, day, High Contrast theme, Smoother scrolling off. [Photograph](nights/2026-12-23/02-all.jpg)
- **Small detail** - A comic strip opened (one picture and a caption; there is no article). The page background below the picture is a slightly gray tone, while the other reading screen is near-white. The gray bottom bar does not match it, so the page looks like a different shade from the rest of the app.  
  Seen on a phone, normal text, day, High Contrast theme, Smoother scrolling off. [Photograph](nights/2026-12-23/02-comic.jpg)
- **Small detail** - The Daily, a screen or two down. The big headline 'Council approves the harbor plan…' is cut off at the top, where it slides under the tabs bar. Only the lower half of its first line shows. This may just be normal scrolling.  
  Seen on a small phone, normal text, night, Sepia Rosewood theme, Smoother scrolling on. [Photograph](nights/2026-12-23/03-daily-lower.jpg)
- **Small detail** - The Daily, at the top. On the Daily cover in the left column, the "Q&A: the engineer who rebui…" headline is cut off mid-word, while the headline next to it fits in full. The two columns of headlines look uneven.  
  Seen on the unfolded Fold, text at 130%, night, Cypress theme, Smoother scrolling off. [Photograph](nights/2026-12-23/04-daily.jpg)
- **Small detail** - The Daily, a screen or two down. At the top of the story list, a line of text is partly clipped just under the Today / This week tabs, so a sliver of letters shows. The scroll edge is not faded or tidy.  
  Seen on the unfolded Fold, text at 130%, night, Cypress theme, Smoother scrolling off. [Photograph](nights/2026-12-23/04-daily-lower.jpg)
- **Small detail** - All Stories. The first dark card has its bottom cut off by the bottom bar, and the 'Last hour' header row is crowded. The 'Mark read' text and its round button are not lined up neatly with the title.  
  Seen on a phone, text at 115%, day, Newsprint theme, Smoother scrolling on. [Photograph](nights/2026-12-23/05-all.jpg)
- **Small detail** - The Daily, a screen or two down. The first story at the top is cut off by the header, and its headline is partly hidden under the tabs. This is normal scrolling, but the top line sits very close to the tab underline.  
  Seen on a small phone, normal text, day, Black & White theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-23/06-daily-lower.jpg)
- **Small detail** - All Stories. The 'Cover story' card shows a headline ('Deadline') with no summary, and the 'Developing' chip row is cut off at the right edge. Both are minor and expected.  
  Seen on a small phone, normal text, day, Black & White theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-23/06-all.jpg)
- **Small detail** - A story, first page. The story's top-bar title is the plain "Harbor" label with a gray square, and the left pane header says "All Stories" while the highlighted card sits beneath it. The left list card at the bottom has a gray gradient fill that looks washed out compared with the other cards.  
  Seen on the unfolded Fold, normal text, night, High Contrast theme, Smoother scrolling on, only one site. [Photograph](nights/2026-12-23/07-story.jpg)
- **Small detail** - Settings. The High contrast switch looks off even though the High Contrast theme is on. The thumb sits on the left, so the toggle shows the wrong state.  
  Seen on the unfolded Fold, normal text, night, High Contrast theme, Smoother scrolling on, only one site. [Photograph](nights/2026-12-23/07-settings.jpg)
- **Small detail** - Settings. The round close (×) button at the top right sits almost against the screen's right edge and the top. It has a bright outline ring that the other controls lack, so it looks crowded and out of line with the cards below.  
  Seen on a phone, text at 130%, night, Sepia Rosewood theme, Smoother scrolling off, no sites yet. [Photograph](nights/2026-12-23/08-settings.jpg)

## Tuesday, December 22 - app 1.507

- **Looks wrong** - The Daily, at the top. In the dark cover's 'Over breakfast' column, the headline 'Q&A: the engineer who rebuil…' is cut off after three lines, while the neighbouring column shows its full headline. The label 'OVER BREAKFAST' also wraps onto two lines, so the two columns no longer line up.  
  Seen on the unfolded Fold, text at 115%, day, Black & White theme, Smoother scrolling on. [Photograph](nights/2026-12-22/01-daily.jpg)
- **Looks wrong** - The Daily, a screen or two down. The first story card in the list is cut off under the header: the top of its headline is hidden behind the tab bar. The 'Today' underline also looks cut off at the edge.  
  Seen on the unfolded Fold, text at 115%, day, Black & White theme, Smoother scrolling on. [Photograph](nights/2026-12-22/01-daily-lower.jpg)
- **Looks wrong** - Settings. In the theme picker, the word "Today" in the Newsprint and Black & White preview tiles is too big for its tile and breaks onto two lines ("Toda" / "y"), so the little previews look broken.  
  Seen on the unfolded Fold, text at 130%, night, Cypress theme, Smoother scrolling off. [Photograph](nights/2026-12-22/04-settings.jpg)
- **Looks wrong** - The Daily, at the top. On the Daily cover, the red 'WEDNESDAY MORNING' line and the grey 'DECEMBER 23' line under it are packed together with almost no gap. They nearly touch, and the date is hard to read against the busy picture.  
  Seen on a phone, text at 115%, day, Newsprint theme, Smoother scrolling on. [Photograph](nights/2026-12-22/05-daily.jpg)
- **Small detail** - A story in Arabic, which reads from right to left. In the right-to-left Arabic story, the byline row mixes the English 'BY' and 'Today, 4:32 AM' in an awkward order, and the byline is not aligned to the right edge like the rest of the text. The row looks jumbled.  
  Seen on the unfolded Fold, text at 115%, day, Black & White theme, Smoother scrolling on. [Photograph](nights/2026-12-22/01-arabic.jpg)
- **Small detail** - A story, first page. The drop cap "O" at the start of the first paragraph is much larger than the text beside it and sits low. It looks awkward next to the first two lines, and the paragraph's first line reads as detached from the rest.  
  Seen on a phone, normal text, day, High Contrast theme, Smoother scrolling off. [Photograph](nights/2026-12-22/02-story.jpg)
- **Small detail** - A comic strip opened (one picture and a caption; there is no article). The page behind the comic is a light gray, while the header and the page-number strip at the bottom are near white. The screen looks like two different backgrounds, and the strip at the bottom looks cut off.  
  Seen on a phone, normal text, day, High Contrast theme, Smoother scrolling off. [Photograph](nights/2026-12-22/02-comic.jpg)
- **Small detail** - The Daily, a screen or two down. The top of the first headline ('Council approves') is cut off where it slides under the tab bar. This looks like normal scrolling under a header, so it is only a minor detail.  
  Seen on a small phone, normal text, night, Sepia Rosewood theme, Smoother scrolling on. [Photograph](nights/2026-12-22/03-daily-lower.jpg)
- **Small detail** - The Daily, at the top. On the Daily cover in the left column, the "OVER BREAKFAST" label wraps onto two lines while "LATE WORD" beside it stays on one, so the two columns' headlines start at different heights. The "Q&A: the engineer who rebui…" headline is also cut off in the middle of a word.  
  Seen on the unfolded Fold, text at 130%, night, Cypress theme, Smoother scrolling off. [Photograph](nights/2026-12-22/04-daily.jpg)
- **Small detail** - The Daily, at the top. The 'NO. 357' line sits directly under '20 READY OFFLINE' with no spacing, so the two read as one cramped block inside the ruled box.  
  Seen on a phone, text at 115%, day, Newsprint theme, Smoother scrolling on. [Photograph](nights/2026-12-22/05-daily.jpg)
- **Small detail** - The Daily, a screen or two down. The top of the story list is cut off right under the tab bar, so the headline at the top is clipped mid-line. It sits against the 'Today / This week' line with no gap.  
  Seen on a small phone, normal text, day, Black & White theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-22/06-daily-lower.jpg)
- **Small detail** - All Stories. The 'Quick reads' chip is faded at the right edge and its border is cut off. The chip row fades out here instead of sliding off cleanly.  
  Seen on a small phone, normal text, day, Black & White theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-22/06-all.jpg)
- **Small detail** - A story, first page. The story's summary line under the headline is a dim gray on black, noticeably fainter than the rest of the text. This is a High Contrast theme, where nothing should look faded.  
  Seen on the unfolded Fold, normal text, night, High Contrast theme, Smoother scrolling on, only one site. [Photograph](nights/2026-12-22/07-story.jpg)
- **Small detail** - Settings. The High contrast switch shows a light left half and a dark right half, so it is hard to tell whether it is on or off. The Green top bar switch next to it looks different, which makes the pair feel inconsistent.  
  Seen on the unfolded Fold, normal text, night, High Contrast theme, Smoother scrolling on, only one site. [Photograph](nights/2026-12-22/07-settings.jpg)
- **Small detail** - Settings. The round close (X) button at the top right sits very close to the screen's right and top edges. Its ring is clipped tight against the edge and is not lined up with the card margins below it.  
  Seen on a phone, text at 130%, night, Sepia Rosewood theme, Smoother scrolling off, no sites yet. [Photograph](nights/2026-12-22/08-settings.jpg)

## Monday, December 21 - app 1.503

- **Looks wrong** - The Daily, at the top. In the Daily cover's two small columns, the headline "Q&A: the engineer who rebuil…" is cut off with an ellipsis after three lines, while the neighbouring headline shows in full. The "FROM THE MARGIN" label wraps onto two lines, so the two columns do not line up.  
  Seen on the unfolded Fold, text at 115%, night, High Contrast theme, Smoother scrolling on. [Photograph](nights/2026-12-21/03-daily.jpg)
- **Looks wrong** - A story opened with no connection. In the left column the 'All Stories' title is pushed up so its top is cut off by the top edge, and the offline pill sits tight under it; the header is cramped and the title is clipped.  
  Seen on the unfolded Fold, text at 130%, day, Newsprint theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-21/06-story.jpg)
- **Small detail** - The Daily, a screen or two down. The headline "Why the price of bread moved twice in one month" runs right up to the right edge of the list and almost touches it, with no margin, unlike the other cards.  
  Seen on a phone, normal text, day, Newsprint theme, Smoother scrolling on. [Photograph](nights/2026-12-21/01-daily-lower.jpg)
- **Small detail** - The Daily, at the top. The 'Today' and 'This week' tab labels look faint and light against the page. The inactive 'This week' tab is the hardest to read.  
  Seen on a small phone, text at 130%, day, Black & White theme, Smoother scrolling off. [Photograph](nights/2026-12-21/02-daily.jpg)
- **Small detail** - A comic strip opened (one picture and a caption; there is no article). In the open comic on the right, the picture is not centered in its column and there is a large empty area below the caption. The Panels story has no article text, so this is only a minor detail.  
  Seen on the unfolded Fold, text at 115%, night, High Contrast theme, Smoother scrolling on. [Photograph](nights/2026-12-21/03-comic.jpg)
- **Small detail** - All Stories. The Developing row is crowded. The red dot is pressed against the left edge, and the pill after 'Rain 17' is cut off at the right edge.  
  Seen on a small phone, normal text, day, Cypress theme, Smoother scrolling on. [Photograph](nights/2026-12-21/05-all.jpg)
- **Small detail** - A comic strip opened (one picture and a caption; there is no article). The page behind the comic is a cool grey-green, while the top bar and bottom strip are warm cream. The mismatch looks like a piece of a different color theme.  
  Seen on a small phone, normal text, day, Cypress theme, Smoother scrolling on. [Photograph](nights/2026-12-21/05-comic.jpg)
- **Small detail** - Settings. The 'Settings' title at the top left is clipped along its bottom edge, so the descenders of the letters are cut off.  
  Seen on the unfolded Fold, text at 130%, day, Newsprint theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-21/06-settings.jpg)
- **Small detail** - Settings. The 'Downloads & offline' row at the bottom has its subtitle text cut off by the bottom edge of the screen.  
  Seen on the unfolded Fold, text at 130%, day, Newsprint theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-21/06-settings.jpg)
- **Small detail** - The Daily, a screen or two down. At the top of the list, the section label above "Next up" ("5 STORIES") is sliced in half by the header bar, so only the bottom of the letters shows.  
  Seen on a phone, text at 115%, night, Black & White theme, Smoother scrolling on, only one site. [Photograph](nights/2026-12-21/07-daily-lower.jpg)
- **Small detail** - The Daily, at the top. The Edition tab in the bottom bar has no small square badge, while the same tab shows one on the All and Saved screens, so the bar is inconsistent from screen to screen.  
  Seen on a small phone, normal text, night, High Contrast theme, Smoother scrolling off, no sites yet. [Photograph](nights/2026-12-21/08-daily.jpg)

## Sunday, December 20 - app 1.503

- **Small detail** - A story, first page. In the left column the 'All Stories' title wraps onto two lines and crowds the top bar, so it looks cramped next to the other screens, where the header is a single line.  
  Seen on the unfolded Fold, text at 130%, day, High Contrast theme, Smoother scrolling on. [Photograph](nights/2026-12-20/01-story.jpg)
- **Small detail** - Search, looking for "council". The search box outline is drawn with a doubled, offset line along its bottom edge, so the field looks slightly messy.  
  Seen on the unfolded Fold, text at 130%, day, High Contrast theme, Smoother scrolling on. [Photograph](nights/2026-12-20/01-search.jpg)
- **Small detail** - The Daily, a screen or two down. The first story in the list has no divider line below it, while the other stories do. The Ledger and Signal cards run together with no rule between them, so the spacing between cards looks uneven.  
  Seen on a phone, text at 115%, day, Sepia Rosewood theme, Smoother scrolling off. [Photograph](nights/2026-12-20/02-daily-lower.jpg)
- **Small detail** - The Daily, at the top. The Daily's cover stats are split into two small boxes that wrap awkwardly. "40 STORIES / 78 MINUTES" sits above "39 READY OFFLINE / NO. 354", each with its own rules, and the figures disagree with the "1 hr 21 min" shown in the player below.  
  Seen on the unfolded Fold, normal text, night, Newsprint theme, Smoother scrolling off. [Photograph](nights/2026-12-20/04-daily.jpg)
- **Small detail** - All Stories. The "Last hour" heading is cut off at the bottom edge of the screen, and the "Mark read" label sits low, out of line with the heading.  
  Seen on the unfolded Fold, normal text, night, Newsprint theme, Smoother scrolling off. [Photograph](nights/2026-12-20/04-all.jpg)
- **Small detail** - Search, looking for "council". The search result cards are inconsistent. The first has a lighter gradient background than the second, and the second has an uneven headline wrap that leaves a short orphan line.  
  Seen on the unfolded Fold, normal text, night, Newsprint theme, Smoother scrolling off. [Photograph](nights/2026-12-20/04-search.jpg)
- **Small detail** - Search, looking for "council". The black 'Offline · showing saved stories' label sits tight under the search box and is not centered on the screen. It looks squeezed in and slightly off from the header above it.  
  Seen on a small phone, text at 115%, day, High Contrast theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-20/06-search.jpg)
- **Small detail** - The Daily, at the top. The 'Inside · December 20' chips at the bottom left are cut off, with the third chip's top edge peeking out below the first two. It looks like a half-hidden row.  
  Seen on the unfolded Fold, normal text, night, Sepia Rosewood theme, Smoother scrolling on, only one site. [Photograph](nights/2026-12-20/07-daily.jpg)
- **Small detail** - Search, looking for "council". In the 'Also in this edition' list on the right, the third entry's headline breaks in the middle of a word ('Internationalizat / ion-heavy…'). It looks like a clumsy break.  
  Seen on the unfolded Fold, normal text, night, Sepia Rosewood theme, Smoother scrolling on, only one site. [Photograph](nights/2026-12-20/07-search.jpg)
- **Small detail** - Saved stories, with nothing saved. In the 'Also in this edition' list on the right, the third entry's headline breaks in the middle of a word ('Internationalizat / ion-heavy…'). It looks like a clumsy break.  
  Seen on the unfolded Fold, normal text, night, Sepia Rosewood theme, Smoother scrolling on, only one site. [Photograph](nights/2026-12-20/07-saved.jpg)

## Saturday, December 19 - app 1.502

- **Looks wrong** - Search, looking for "council". The first result card has a gray gradient fill, while the card below it is plain black. The cards look like they belong to different styles in this black-and-white High Contrast theme.  
  Seen on a small phone, text at 130%, night, High Contrast theme, Smoother scrolling off. [Photograph](nights/2026-12-19/04-search.jpg)
- **Small detail** - A comic strip opened (one picture and a caption; there is no article). The comic page background is a cool grey-white, noticeably different from the warm cream used in the header and the other reading screens, so the page looks like it belongs to another theme.  
  Seen on a small phone, text at 115%, day, Cypress theme, Smoother scrolling on. [Photograph](nights/2026-12-19/01-comic.jpg)
- **Small detail** - The Daily, at the top. The pale circle on the dark cover sits partly behind the 'Ready offline / Saturday morning' text and cuts through the line, so the end of the date line is slightly harder to read.  
  Seen on the unfolded Fold, normal text, day, Newsprint theme, Smoother scrolling off. [Photograph](nights/2026-12-19/02-daily.jpg)
- **Small detail** - The Daily, a screen or two down. The story list looks dimmed with a grey wash while the right-hand cover page is not, so the two sides look unevenly shaded.  
  Seen on the unfolded Fold, normal text, day, Newsprint theme, Smoother scrolling off. [Photograph](nights/2026-12-19/02-daily-lower.jpg)
- **Small detail** - Search, looking for "council". The two result cards are not the same width as the 'Follow this topic' button above them, and the headline in the second card breaks awkwardly, leaving 'harbor plan after a' short on its line.  
  Seen on the unfolded Fold, normal text, day, Newsprint theme, Smoother scrolling off. [Photograph](nights/2026-12-19/02-search.jpg)
- **Small detail** - Settings. The 'Bigger buttons' switch is a flat grey-on-white rectangle with a dot, which looks unlike the other switch and is hard to tell as on or off.  
  Seen on the unfolded Fold, normal text, day, Newsprint theme, Smoother scrolling off. [Photograph](nights/2026-12-19/02-settings.jpg)
- **Small detail** - Settings. In the settings list, the gap between 'Sites & backup' and 'Motion & battery' is larger than the gaps between the other rows, and the divider line under 'Sites & backup' is missing. The list rhythm is uneven there.  
  Seen on a phone, normal text, night, Black & White theme, Smoother scrolling on. [Photograph](nights/2026-12-19/03-settings.jpg)
- **Small detail** - Search, looking for "council". The large faint "H" letter at the top right of the second result card is almost invisible against the black background.  
  Seen on a small phone, text at 130%, night, High Contrast theme, Smoother scrolling off. [Photograph](nights/2026-12-19/04-search.jpg)
- **Small detail** - The Daily, at the top. In the left column the Play Daily button sits in the bottom-right corner of its grey box, not lined up with the '40 stories · 1 hr 21 min' text above it. The box looks cramped and the grey is a dull cold tone against the warm maroon cover.  
  Seen on the unfolded Fold, text at 115%, day, Sepia Rosewood theme, Smoother scrolling on. [Photograph](nights/2026-12-19/05-daily.jpg)
- **Small detail** - A story, first page. The drop cap 'O' at the start of the article is a large letter followed by 'fficials' on the next line, so the first word reads as split. The first line's text also sits higher than the lines below it.  
  Seen on the unfolded Fold, text at 115%, day, Sepia Rosewood theme, Smoother scrolling on. [Photograph](nights/2026-12-19/05-story.jpg)
- **Small detail** - The Daily, a screen or two down. The first two story entries have no divider line between them, while the later entries do, so the spacing and separators look uneven.  
  Seen on a phone, normal text, day, Cypress theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-19/06-daily-lower.jpg)
- **Small detail** - A story opened with no connection. The first paragraph's large drop cap "O" is separated from the rest of its word, so it reads "O fficials" with a visible gap, and the cap sits oddly against the text beside it.  
  Seen on a phone, normal text, day, Cypress theme, Smoother scrolling off, then the connection is lost. [Photograph](nights/2026-12-19/06-story.jpg)
- **Small detail** - Settings. In the left list, the "Everything stays on this phone" row sits tight against the profile block above it, with almost no gap, so it looks squeezed in.  
  Seen on the unfolded Fold, text at 130%, night, Black & White theme, Smoother scrolling off, no sites yet. [Photograph](nights/2026-12-19/08-settings.jpg)

---
Tonight's photographs, all of them: [nights/2026-12-25](nights/2026-12-25). The situations change every night, so a fault can come and go with the screen, text size or theme it needs.
