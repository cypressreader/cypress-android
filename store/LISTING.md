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
Four themes for day and night: Cypress, Newsprint, Sepia Rosewood, and Black & White. Choose your text size, fonts and card sizes. Add widgets to your home screen.

MADE FOR FOLDABLES AND TABLETS
Unfold your phone and the World Edition opens to two facing pages. Or keep your list on one side and the open story on the other.

PRIVATE BY DESIGN
No account. No tracking of what you read. Your sites, saved stories and reading history stay on your device. Anonymous usage counts are optional, and off unless you turn them on.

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
- Digital purchases: **Yes** (subscription)
- Expect a Teen or Mature 17+ style rating because of the open web content.

## Target audience
- Age groups: 18 and over (optionally 16-17). Do **not** pick any age under 13, and do not join the Families program.

## News app declaration
- Is it a news app? **Yes** (News & Magazines). Google asks for contact details and the publisher's ownership on the store page and in the app; the app shows each site's name and links to its original story.

## Data safety form: suggested answers
Does the app collect or share user data? **Yes** (only what is listed here).
| Data type | Collected or shared | Why | Optional? |
|---|---|---|---|
| App interactions (feature use counts) | Collected | Analytics | Yes, off unless turned on |
| Crash logs / diagnostics (error messages, app version) | Collected | Analytics, app functionality | Yes (usage counts or Report a problem) |
| Other user-generated content (problem report text) | Collected | App functionality (support) | Yes, only when sent |
| Search history (words typed to find new sites; places typed for Near you) | Shared with Feedly, Google News, Bing News | App functionality | Yes, only when used |
| Purchase history | Handled by Google Play | Subscription | Required for paid features |
- Is data encrypted in transit? **Yes**
- Can people ask for their data to be deleted? **Yes** (email request; usage counts hold no ID and expire after about 13 months)
- No account, no location, no contacts, no photos, no advertising ID.

## Permissions you will be asked about
- Foreground service (media playback): used for Read aloud so audio keeps playing with the screen off. Play asks for a short video showing it: start Read aloud, lock the phone, show the lock-screen player.
- Notifications: new-story alerts and the audio player.

## Before the first upload (must fix in code)
See `FIXES.md`, "Play Store readiness": target Android 16 (API 36), remove the self-updater for the Play build, add Play Billing, update privacy page and website.
