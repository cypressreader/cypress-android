# A second look at the app change

Read Dec 30, 8:51 PM Pacific, against `origin/main` (267,443 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** Assignment to T without const/let creates an implicit global (and throws in strict mode) in edSay.  
  `T=new Set(sigW(a.title));if(P.length<4)return null;`
