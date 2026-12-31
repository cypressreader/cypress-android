# A second look at the app change

Read Dec 30, 8:23 PM Pacific, against `origin/main` (259,602 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** The change ends in the middle of an expression with an unterminated comment, string and function body, so the script cannot parse and everything on the page fails.  
  `if(!E0.hd){const EL=edEvent(lead,pool),/* another war's report tucked under a story`
