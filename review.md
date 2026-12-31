# A second look at the app change

Read Dec 30, 8:04 PM Pacific, against `origin/main` (253,251 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** T is assigned without being declared in this function, so in strict mode it throws a ReferenceError and edSay never finds a quote.  
  `T=new Set(sigW(a.title));if(P.length<4)return null;`
