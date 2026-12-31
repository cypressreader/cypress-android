# A second look at the app change

Read Dec 30, 7:26 PM Pacific, against `origin/main` (242,797 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** Inside edSay, `T=new Set(sigW(a.title))` is assigned without a declaration (the preceding `const ... ,W=...;T=` ends the const list with a semicolon), creating an implicit global and throwing in strict mode.  
  `function edSay(a,html){`
