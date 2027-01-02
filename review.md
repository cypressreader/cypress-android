# A second look at the app change

Read Jan 1, 7:39 PM Pacific, against `origin/main` (18,150 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** When line-height is 'normal', parseFloat gives NaN so h is NaN; the h>0 check prevents a height but the sample is then not sized, and the mask fade was removed, so text is cut mid-line.  
  `const sz=()=>{smpSet(p);p.style.marginBottom='';const c=getComputedStyle(p),l=parseFloat(c.lineHeight),h=Math.max(1,Math.floor(106/l))*l;`
