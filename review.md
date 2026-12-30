# A second look at the app change

Read Dec 30, 2:28 PM Pacific, against `origin/main` (159,666 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The word 'cur' is used for story count before it is defined in this scope and siteList(k.words[0],0) passes max undefined, which becomes NaN in Math.max(1,max-mine.length) so slice(0,NaN) returns no sites.  
  `if(!q&&S.sel.startsWith('k:')&&cur.length<6){const k=S.sk.find(x=>'k:'+x.id===S.sel),l=k&&k.words&&siteList(k.words[0],0);`
- **Likely wrong:** Turning high contrast off when theme was already eink leaves S.hc false but theme stays eink, and S.hcWas is not restored, so the reader cannot leave Black & White via the switch.  
  `if(k==='hc'){if(S.hc){if(S.theme!=='eink'){S.hcWas=S.theme||'halcyon';S.theme='eink'}else delete S.hcWas}else if(S.hcWas&&S.hcWas!=='eink')S.theme=S.hcWas;`
