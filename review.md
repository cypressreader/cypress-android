# A second look at the app change

Read Dec 11, 2:46 PM Pacific, against `origin/main` (6,149 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Each 3-second tick after 15 seconds without progress calls wePreload again, so while the pass keeps ending with nothing new it restarts downloads repeatedly instead of one more pass as the comment says.  
  `if(left&&WE.on===false&&dpOk(1)&&S.sel==='we'&&Date.now()-w.at>15000)wePreload();`
- **Likely wrong:** WE.cur may be undefined or not yet loaded when the button is tapped or the tick fires, which would throw.  
  `const weKdLeft=()=>WE.cur.filter(x=>!acHas(x.link)&&!isPay(x));`
- **Likely wrong:** The label progress counts ready stories as WE.cur.length minus left, which includes paywalled stories as ready, so the displayed 'N of M ready' is overstated.  
  `if(l&&l.nodeType===3)l.nodeValue=w?'Waiting for the whole edition: '`
