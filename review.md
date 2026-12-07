# A second look at the app change

Read Dec 6, 6:16 PM Pacific, against `origin/main` (12,497 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** 'Webcomic Name' is a placeholder, not a real site, so it will appear as a bogus source in the pack.  
  `'Cyanide & Happiness','PBF Comics','Webcomic Name']}`
- **Likely wrong:** The change note says '32 new ones' but the diff adds 31 packs, so the number shown to readers is wrong.  
  `Good news."];`
- **Likely wrong:** The sort uses th() with findIndex over wk, but the items are added to cur during map, and the date is parsed from x.d which may be undefined, producing 'Invalid Date' for readers.  
  `const i=I(x);cur[i].wsec='The week in review';cur[i].wnum=0}return '<li>${i0<0?A(x):`
