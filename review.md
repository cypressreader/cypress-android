# A second look at the app change

Read Jan 1, 6:49 PM Pacific, against `origin/main` (17,838 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** When line-height is 'normal', parseFloat returns NaN, so the sample height is never set and the sample can overflow or clip; this quote depends on a computed lineHeight that is not always numeric.  
  `const sz=()=>{smpSet(p);const l=parseFloat(getComputedStyle(p).lineHeight);if(l>0)p.style.height=Math.max(1,Math.floor(106/l))*l+'px'`
- **Likely wrong:** The variable `a` may not exist in this scope (other code uses curA), which would throw a ReferenceError when translating.  
  `if(a.book){toast('This chapter can’t be translated on this phone');return}`
- **Likely wrong:** Leftover debug logging pushes data into a global array on every layout pass, growing without bound.  
  `(window.__cl=window.__cl||[]).push({k,j,ml:ml.map(a=>[a.title,n1(a)]),cl:cl.map(a=>[a.title,n1(a)])});`
