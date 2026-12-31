# A second look at the app change

Read Dec 30, 8:58 PM Pacific, against `origin/main` (268,658 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** EDLAW is a regex with no capture group, so x[1] is undefined and calling toLowerCase on it throws a TypeError whenever a headline matches.  
  `if(!y||x[1].toLowerCase()!==y[1].toLowerCase())return false;`
