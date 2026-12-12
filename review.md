# A second look at the app change

Read Dec 11, 7:00 PM Pacific, against `origin/main` (2,301 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Throwing an Error here aborts the fetch path for this feed instead of falling back, and the message promises Bing is asked, which the thrown error may prevent.  
  `if(gnOff()){lg.push('Google News is turning CyPress away for now, so Bing is asked instead');throw new Error('google resting')}`
