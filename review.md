# A second look at the app change

Read Dec 30, 3:42 PM Pacific, against `origin/main` (183,759 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** If the topic exists but has no words array, `.words[0]` throws, and the empty-topic screen fails to draw instead of showing the message.  
  `siteList((S.sk.find(x=>'k:'+x.id===S.sel)||{words:['']}).words[0],0)`
