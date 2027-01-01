# CyPress Reader: Google Play listing kit

Everything here is ready to paste into Play Console. Images are in `store/play/` (before each release: `node store/src/capture.js` retakes the screens from today's app, then `node store/src/render.js` puts them in their frames).

## Images
| Slot in Play Console | File | Size |
|---|---|---|
| App icon | `play/icon-512.png` | 512 x 512 |
| Feature graphic | `play/feature-graphic-1024x500.png` | 1024 x 500 |
| Phone screenshots (upload in this order) | `play/phone-1-daily.png` ... `phone-7-private.png` | 1080 x 1920 |
| 7-inch and 10-inch tablet screenshots (same two files in both) | `play/tablet-1-daily.png`, `play/tablet-2-reader.png` | 2560 x 1600 |

All app screens use the built-in made-up sample stories, so no real publisher names or photos appear.

## Store text
**App name (30 max):** CyPress Reader

**Short description (80 max):**
Your sites, books, podcasts and videos in one beautiful reader. No account.

**Full description (4000 max):**
You know that feeling: a good magazine, and nowhere to be? CyPress Reader brings that to the news. Follow the sites you like and read them in one beautiful place.

ALL YOUR SITES, YOUR WAY
Every new story from the sites, blogs and magazines you follow lands in one feed. See it as cards, columns or a simple list. Search by topic to find new sites, group them into folders, and save stories to read later, even offline.

TURN PAGES, OR SCROLL
Read a story page by page like a magazine, or scroll the way you always have. Switch whenever you like.

THE DAILY, MORNING AND EVENING
The best new stories from your own sites, gathered into one edition with a cover story, short reads and long ones. It has an end, so you know when you're caught up.

A WORLD MAGAZINE, TWICE A DAY
The World Edition reads hundreds of news outlets and counts what they report. The biggest stories become a magazine with a cover, a contents page and sections from World to Science. It is chosen by counting, not by guessing about you.

KEEP WATCHING WHILE YOU READ
Follow video channels next to your sites. Play a video in the feed and it stays with you while you scroll, or open a story and read.

BOOKS AND PODCASTS, TOO
Open your own EPUB books and pick up where you left off. Follow podcasts and play them right here.

HAVE IT READ TO YOU
Listen turns any story into audio, with controls on your lock screen. Download a Natural voice for a more human sound.

EASY ON THE EYES
Five themes for day and night: Cypress, Newsprint, Sepia Rosewood, Black & White, and Dynamic, which takes its color from the picture on your cover. Choose your text size, fonts and card sizes. Add widgets to your home screen.

MADE FOR FOLDABLES AND TABLETS
Unfold your phone and the World Edition opens to two facing pages. Or keep your list on one side and the open story on the other.

PRIVATE BY DESIGN
No account. No ads that follow you. Your sites, saved stories and history are kept on your phone. Anonymous usage counts are optional, and off unless you turn them on.

## Category and contact
- App category: News & Magazines
- Tags: news reader, magazine, read later
- Developer name: Cy (the Google account itself is in David's legal name; only the display name is Cy)
- Contact email: hello@cypressreader.com (Cloudflare Email Routing forwards it to cypressreader@gmail.com)
- Website: https://cypressreader.com
- Support page: https://cypressreader.com/help.html
- Privacy policy URL: https://cypressreader.com/privacy.html

## Content rating questionnaire (IARC): suggested answers
- Category: Reference, News, or Educational
- Violence, sexual content, profanity, drugs, gambling: the app has none of its own. It shows whatever the sites the person chooses publish, so answer **Yes** to "Does the app display or link to unrestricted web content / user-chosen content?"
- People can't talk to each other in the app, there's no user-generated content shared with others, and no location sharing.
- Digital purchases: **No** (the app sells nothing)
- Expect a Teen or Mature 17+ style rating because of the open web content.

## Target audience
- Age groups: 18 and over (optionally 16-17). Do **not** pick any age under 13, and do not join the Families program.

## News app declaration
- Is it a news app? **Yes** (News & Magazines). Google asks for contact details and the publisher's ownership on the store page and in the app; the app shows each site's name and links to its original story. Contact page: https://cypressreader.com/help.html

## Data safety form: suggested answers
Rewritten 29 Dec 2026 from what the app sends today. **Draft: David approves these before anything goes to Google.** Recheck against Google's wording on the day.

Does the app collect or share user data? **Yes** (only what is listed here).
| Data type in Google's form | What it really is | Collected or shared | Why | Optional? |
|---|---|---|---|---|
| App interactions | Feature use counts, one report a week; no ID | Collected | Analytics | Yes, off unless turned on |
| Crash logs, Diagnostics, Other app performance data | Error messages, app version and speed in the usage counts or a problem report. Also what Google's translation and summary parts send Google: how fast they ran and whether they failed | Collected | Analytics, app functionality | Counts and reports: yes. Google's parts: sent when translation or summaries run |
| Device or other IDs | A random ID for this installation, made and sent by Google's translation and summary parts, with phone model, Android version, app version and languages. No advertising ID | Collected | Analytics | Sent when those features run |
| Other user-generated content | Text of a problem report; a messy story you send | Collected | App functionality (support) | Yes, only when sent |
| Email address | Only of someone who writes to hello@cypressreader.com | Collected | App functionality (support) | Yes |
| Web browsing history | The address of a story: sent to a helper (Jina reader, Morss, Google News) when the site gives only an excerpt; kept about 13 months on our link service when a short share link is made; in a problem report made from a story | Collected and shared | App functionality | Helpers: no. Links and reports: yes, only when used |
| In-app search history | Words typed to find new sites (Feedly), places typed for Near you (Google News, Bing News), a word looked up (Wiktionary, Wikipedia) | Shared | App functionality | Yes, only when used |
- Is data encrypted in transit? **Yes** for everything in this table. (Some publishers' own pages are plain http; that is reading a site, and nothing about the person is sent.)
- Can people ask for their data to be deleted? **Yes** (email request; usage counts hold no ID; counts, reports and links expire after about 13 months)
- No account, no purchases, no location permission, no contacts, no photo library, no advertising ID.

## Permissions you will be asked about
- Foreground service (media playback): used for Read aloud and podcasts so audio keeps playing with the screen off. Play asks for a short video showing it: start Read aloud, lock the phone, show the lock-screen player.
- Notifications: new-story alerts and the audio player.
- Camera: only for "Move to a new phone", to read the codes on the old phone's screen. Asked the first time Scan codes is tapped; pictures are never saved or sent.
- Start with the phone: puts the background refresh, the morning edition and the widgets back on their schedule after a restart. It opens nothing.
- Vibration: touch feedback.

## The store copy differs from the download
`scripts/prepare_android.py --play` makes it: no self-updater, no install permission, and the hidden browser reads secure pages only and never waits for or shows a site's robot check (the story page offers the site instead).

## Before the first upload
See `LAUNCH.md`.
