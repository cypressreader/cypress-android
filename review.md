# A second look at the app change

Read Dec 11, 6:55 PM Pacific, against `origin/main` (2,148 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** localStorage.getItem is not wrapped in try/catch, so a storage error (blocked storage) throws at start-up and breaks the whole script.  
  `let GNB=+(localStorage.getItem('folio-gnb')||0);`
- **Likely wrong:** Throwing here aborts the whole feed fetch, and the message promises Bing is asked instead, but nothing visible does that fallback.  
  `if(gnOff()){lg.push('Google News is turning CyPress away for now, so Bing is asked instead');throw new Error('google resting')}`
