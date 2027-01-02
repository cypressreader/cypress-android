# A second look at the app change

Read Jan 2, 1:41 AM Pacific, against `origin/main` (47,356 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** Cache entries saved before this change have no `wcv`, so `c.wcv.k` throws a TypeError when restoring the Daily.  
  `if(!c||Date.now()-c.t>6e5||c.sig!==dailySig()||S.sel==='today'&&c.wcv.k!==weCvK())return false;`
- **Likely wrong:** The cover is a <section> with data-weopen that contains a <button>, so one interactive element sits inside another (the whole cover is clickable).  
  `class="wcv-b">Open the World Edition</button></div></div></section>'}}catch(x){elog('weCv',x);return {k:'',h:''}}}`
- **Likely wrong:** `pick` is not defined in the shown code and SVSEL was just cleared by svEnd, so the count can throw or be wrong.  
  `if(k==='del'){const was=S.saved.slice();S.saved=S.saved.filter(a=>!SVSEL.has(a.link));save();svEnd();toast('Removed '+plu(pick.length,'story','stories')`
