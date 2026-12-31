# A second look at the app change

Read Dec 31, 10:10 AM Pacific, against `origin/main` (101,063 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** ed.so is read via ed.so.indexOf inside q before the check, and when ed.dy is set but ed.so is unset the sort branch is skipped, while later edits may call indexOf on undefined if ed.so is cleared; also ed.fx is read as a key though only ed.ft/S.edn.ft is stored.  
  `if(!ed.so){if(S.edn&&!HOLD.l)ed.so=CH.map(c=>c[0])}else CH.sort((a,b)=>q(a)-q(b))`
- **Likely wrong:** Reads ed.ft but the code only stores ed.fx (text) and S.edn.ft, so the saved Long Look story is never found again and the feature is rechosen/changes under the reader.  
  `ft=ed.fx&&rest.find(a=>a.link===ed.ft)||null;`
