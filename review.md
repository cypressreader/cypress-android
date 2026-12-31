# A second look at the app change

Read Dec 31, 9:31 AM Pacific, against `origin/main` (67,565 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The saved pick is gated on `ed.fx` (the text) but looked up by `ed.ft`, which is never set on `ed` (only `S.edn.ft` is). So the saved feature is not found and may be re-chosen or dropped.  
  `ft=ed.fx&&rest.find(a=>a.link===ed.ft)||null;`
- **Likely wrong:** The block is gated on ed.dy!=null, and `ed.so.indexOf` in q is evaluated only in the else branch, but when ed.dy is set from a stored edition without ed.so the order is never saved; also sorting reverts the pace reordering done just before.  
  `if(!ed.so){if(S.edn&&!HOLD.l)ed.so=CH.map(c=>c[0])}else CH.sort((a,b)=>q(a)-q(b))`
