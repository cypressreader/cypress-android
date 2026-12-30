# Google Play launch checklist

Made 22 Dec 2026, from the app at 1.506. **Nothing in Parts 2-4 starts until David says the app is ready.**
Replaces the "still open" lists in FIXES.md (2 and 23 Nov) as the place to look; the detail stays there.
Plan: launch free, no purchases. Payments come later, if people keep using it.

## Part 1. The bug bar: when is it "relatively bug free"?

Ready means ALL of these are true at the same time:

| # | Test | Where it stood on 29 Dec 2026, the day 1.518 went out |
|---|---|---|
| 1 | 14 days in a row with no serious bug | **Day 0 is 29 Dec 2026.** Done on 12 Jan 2027 if no serious bug turns up |
| 2 | No new features during those 14 days, only fixes | Starts with 1.518: only fixes until 12 Jan |
| 3 | No open problem reports | **Met**: all 29 reports are fixed |
| 4 | Nightly check-up: 7 nights with nothing "broken" and nothing that "looks wrong" | Not met: 0 broken, 20 look wrong in the week to 29 Dec (2 of them on 1.518) |
| 5 | A week of check-ins with no app errors | Met so far (none since 1.504), though from very few devices; 1.518 has no check-in yet |
| 6 | David passes the 15 phone checks below, on the Fold and on a plain phone | Not started: 0 of 15 |
| 7 | All automatic tests pass on the version to be sent | **Met**: every test, layout, speed and emulator check passed on 1.518 |

**Serious bug** (restarts the 14 days): it crashes or freezes; loses saved stories, sites or settings; a story from a
followed site won't open or is unreadable; audio stops by itself; a button does nothing; you get stuck.
**Not serious** (fix it, the count goes on): spacing, a clipped headline, a color, a slow moment.

### The 15 phone checks (instead of the long history in TESTING.md)
- [ ] Fresh install: pick sites, first stories appear, nothing confusing
- [ ] Update over an older version: sites, saved stories and settings all still there
- [ ] Open 20 stories from 10 different sites: all readable
- [ ] The Daily, cover to end
- [ ] World Edition, cover to end, page turns included
- [ ] Listen for 15 minutes with the screen locked; pause and skip from the lock screen
- [ ] A phone call or another app's audio interrupts, then listening resumes properly
- [ ] Airplane mode: saved stories open, nothing hangs
- [ ] Save, find it again, remove it, Undo
- [ ] Search for a topic, follow a new site, unfollow it
- [ ] Share a story out, and share a link in from the browser
- [ ] Fold and unfold in the middle of a story; turn the phone sideways
- [ ] Largest text size: Daily, a story, Settings
- [ ] Day and night in all four themes
- [ ] Leave it overnight: notification, widget and new stories are right in the morning

## Part 2. Get ready

Claude:
- [ ] Look into the 3 open reports and the 14 errors from 1.504
- [ ] Clear the "looks wrong" items from the nightly check-up
- [x] Make the store build stop loudly if it fails (today a failure is ignored)
- [x] Change the listing drafts to "no purchases" (they say Yes to a subscription)
- [ ] Retake the store pictures from the final version
- [ ] Prepare the website's Google Play button, switched on only on launch day
- [ ] Fix the share page for people not on Android (it offers them a download they can't open)
- [ ] Recheck Google's current rules and every answer in store/LISTING.md

David decides:
- [ ] Full-text helpers and publishers' photos: keep, make optional, or limit. Ask a media/copyright lawyer BEFORE
      going public, even while it is free. This covers the World Edition too.
- [ ] The developer name shown in the store ("Cy" today; Google wants news apps to have clear ownership)
- [ ] The signing key and data-safety answers (reminder already set for 29 Dec)

## Part 3. Private test on Google Play

David:
- [ ] Open a Google Play developer account ($25 once) and verify identity
- [ ] Fill in the forms by pasting from store/LISTING.md: data safety, age rating, news app, background audio, camera
- [ ] Record the short background-audio video Google asks for
- [ ] Invite 15-20 people with Android phones. Google needs 12 who stay joined for 14 days in a row, so allow for dropouts.
      (Applies to personal accounts opened after 13 Nov 2023.)

Claude:
- [ ] Download the store file of the chosen version the day it is built (GitHub keeps it 90 days)
- [ ] Make the store file and fix what Google's own automatic device test finds
- [ ] After the first upload, add Google's signing certificate to the website so links open in the app
- [ ] Write the invite, a one-page "what to try" and a feedback summary for Google's questions
- [ ] Fix what testers report

## Part 4. Go public
- [ ] David applies for public release (Google says review usually takes 7 days or less)
- [ ] Release to a small share of people first, then widen
- [ ] Switch the website button on
- [ ] After 30 days: how many people still open it weekly? Decide about payments then.
