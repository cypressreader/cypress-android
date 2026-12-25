# A second look at the app change

Read Dec 25, 12:15 AM Pacific, against `origin/main` (15,912 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** g and v are not checked for null, so a missing #gear or #gv throws on v.hidden=false or g.scrollWidth.  
  `sideFit(){const l=$('#logo'),w=l&&l.querySelector('.lgw'),g=$('#gear'),v=$('#gv');if(!w||!l.clientWidth||sideFit.k===l.clientWidth)return;`
- **Likely wrong:** S.prate is no longer set when a story has a feed, so the global rate is never updated and other code reading S.prate gets a stale speed.  
  `if(a&&a.feedId)(S.prates=S.prates||{})[a.feedId]=v;else S.prate=v;`
- **Likely wrong:** The `.we-in>*{position:relative}` rule has lower specificity so this fix works, but the doubled class hack plus the `:not(:has(...))` in non-story CSS is fine; however the earlier removal of padding-top drops the safe-area inset so content sits under the status bar.  
  `.we-op.we-ng.we-ng>.we-in>.we-ex{position:absolute}`
