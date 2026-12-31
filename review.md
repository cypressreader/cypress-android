# A second look at the app change

Read Dec 31, 3:00 PM Pacific, against `origin/main` (163,622 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** If no feed matches the selection, f is undefined and feedMast(f, ...) throws while the list is being drawn.  
  `const f=S.feeds.find(x=>'s:'+x.id===sel);if(!g.querySelector(':scope>.fmast'))g.insertAdjacentHTML('afterbegin',feedMast(f,`
