# A second look at the app change

Read Dec 13, 11:25 AM Pacific, against `origin/main` (11,582 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** If cvP.w or cvP.h is missing, the minimum becomes 0 and is below 900, so a photo with no size data is treated as too small and shown as the square stand-in.  
  `cvSq=!cvSd&&!!cvP&&!!(cvP.soft||Math.min(+cvP.w||0,+cvP.h||0)<900)`
