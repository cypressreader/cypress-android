# A second look at the app change

Read Dec 6, 6:26 PM Pacific, against `origin/main` (12,746 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** This is a placeholder, not a real site; it shows up in the starter pack site list and can't be matched to a feed.  
  `'Webcomic Name'`
- **Likely wrong:** If `j[n]` is not an array (e.g. null or a string), `for...of` throws or iterates characters, and a key like 'constructor' on TOPICS would hit prototype members; a bad entry aborts the whole merge.  
  `for(const n in j)for(const k of j[n])if(typeof k==='string'){const l=TOPICS[k]=TOPICS[k]||[]`
- **Likely wrong:** Mutating `cur` while building the page and then calling A(x) for a story that was just added means the later lookups may use stale indexes, and `x.d` may be missing, making `new Date(undefined)` print 'Invalid Date'.  
  `const i0=cur.findIndex(c=>c.link===x.l);if(i0<0){const i=I(x);cur[i].wsec='The week in review';cur[i].wnum=0}`
- **Likely wrong:** The CHANGES text claims 32 new packs but the diff adds only 31 entries, so the reader-visible count is wrong.  
  `first eleven keep their places (the welcome screen uses them by number)`
