# A second look at the app change

Read Dec 11, 10:40 PM Pacific, against `origin/main` (9,245 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** forEach passes (element, index, list) to weMeltSoon, and since weMeltSoon cancels the single shared WEM frame each call, only the last cover gets melted after a resize.  
  `clearTimeout(weMeltSoon.t);weMeltSoon.t=setTimeout(()=>document.querySelectorAll('.we-cv.we-cf-host,.we-cv.we-cs1').forEach(weMeltSoon),300)`
