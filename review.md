# A second look at the app change

Read Dec 22, 1:26 AM Pacific, against `origin/main` (120,094 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** The old dgwk dependency on 'dgon' remains after dgon is deleted, so it runs last and hides the Weekly review switch the new rule just showed.  
  `['[data-tg="lowfx"]',()=>isOn('cyfx')],['[data-tg="dgwk"]',()=>isOn('dgon')]];`
- **Will break:** Uses a `months` variable that is not defined in the shown yirData, which would throw a ReferenceError and break the year review.  
  `const mo={};Object.keys(months).forEach(k=>{mo[+k-1]=months[k]});`
- **Likely wrong:** Migration runs on any user with dgon set true but sets nothing, and users who had dgon off lose nothing; but SET_DEPS still keeps a stale entry using isOn('dgon') that is now always false, so the Weekly review row is hidden.  
  `if(S.dgon!=null){if(!S.dgon)S.dgnotif=false;delete S.dgon;saveSoon()}`
