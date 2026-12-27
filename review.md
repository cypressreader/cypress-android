# A second look at the app change

Read Dec 27, 1:11 PM Pacific, against `origin/main` (8,286 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Previously only taps on .book were swallowed; now every tap outside the sheet except #mo/#rp is swallowed, blocking taps on other buttons such as links and controls while the sheet is open.  
  `if(!t.closest('#aapop')){aaClose(false);if(!t.closest('#mo,#rp')){e.stopPropagation();e.preventDefault()}/*`
