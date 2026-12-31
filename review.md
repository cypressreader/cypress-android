# A second look at the app change

Read Dec 31, 12:04 PM Pacific, against `origin/main` (121,405 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** When the image has no strong color, no bin beats the initial value, so li stays [0,0] and the hue is computed from empty bins via atan2(0,0)=0, giving a fake red hue of 0 instead of a gray result.  
  `const li=lv.reduce((m,z,i)=>{const n=lv[(i+1)%24],v=z[2]+n[2];return v>m[1]?[i,v]:m},[0,0]),la=lv[li[0]],lb=lv[(li[0]+1)%24]`
- **Likely wrong:** DG0 is defined later in the file than where this code is shown to run in the same scope, and `ed.fx&&rest.find(a=>a.link===ed.ft)` reads ed.ft which is never set on ed (only S.edn.ft), so the saved feature is never restored.  
  `if(!ft&&(!dgOpen()||(document.querySelector('main').scrollTop||0)<150)){ft=rest.filter(a=>DG0.has(a.link)`
- **Likely wrong:** ed.ft is never assigned (the code stores ed.fx and S.edn.ft), so the kept Long Look story is never found again and the feature is re-chosen.  
  `ft=ed.fx&&rest.find(a=>a.link===ed.ft)||null`
