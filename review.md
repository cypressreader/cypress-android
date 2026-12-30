# A second look at the app change

Read Dec 29, 5:49 PM Pacific, against `origin/main` (57,320 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** With exactly two search words the threshold is 2, which is every word, so the 'most of the words' fallback now returns nothing for a two-word query.  
  `nd=Math.max(2,Math.ceil(QW.re.length/2));cur=qAll.map(a=>[a,QW.n(qTx(a))]).filter(x=>x[1]>=nd)`
- **Likely wrong:** quietRender is used as an object holding properties, and QRT is cleared but never assigned, so the waiting render path can silently drop redraws and loop.  
  `if(S.sel==='today'&&S.group!==false&&!firstDraw&&!document.hidden&&(quietRender.p||0)<8){if(quietRender.w)return;`
