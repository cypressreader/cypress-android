# A second look at the app change

Read Dec 22, 12:50 AM Pacific, against `origin/main` (103,127 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** The Elsewhere block is built only when deskCov returns a story, but the guard allows opening with deskCov that may be null elsewhere; also `+(()=>{` was appended with `++(` producing a syntax error.  
  `if(!H.tl.length&&!H.cov.length&&!deskCov(a)){toast('No`
