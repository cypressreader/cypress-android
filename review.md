# A second look at the app change

Read Dec 22, 12:36 AM Pacific, against `origin/main` (83,868 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** The leftover dgon dependency runs after the new dgwk rule and, since S.dgon is deleted, always hides the weekly review toggle.  
  `['[data-tg="lowfx"]',()=>isOn('cyfx')],['[data-tg="dgwk"]',()=>isOn('dgon')]];`
- **Likely wrong:** Uses :has() in CSS that applies to the top bar on story pages' shared stylesheet, which the app forbids for story-page CSS.  
  `.top:has(>#srch.open) #ttl{flex:0 1 auto}body.narrow .top:has(>#srch.open) #nup{display:none}`
- **Likely wrong:** `own.includes(k)` treats any short keyword contained in the site name as the site name, wrongly dropping legitimate topics (e.g. 'times' topics, substrings).  
  `const own=String(fof(a).title||'').toLowerCase();let`
