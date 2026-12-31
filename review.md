# A second look at the app change

Read Dec 30, 9:35 PM Pacific, against `origin/main` (279,247 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** `k.words[0]` can be undefined for an empty words array, passing undefined into siteList.  
  `if(!q&&S.sel.startsWith('k:')&&cur.length<6){const k=S.sk.find(x=>'k:'+x.id===S.sel),l=k&&k.words&&siteList(k.words[0],0);`
