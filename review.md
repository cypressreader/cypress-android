# A second look at the app change

Read Jan 2, 1:05 AM Pacific, against `origin/main` (47,058 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Cache entries saved before this change have no wcv, so c.wcv.k throws a TypeError when restoring the Daily.  
  `if(!c||Date.now()-c.t>6e5||c.sig!==dailySig()||S.sel==='today'&&c.wcv.k!==weCvK())return false;if(S.sel==='today')WECV=c.wcv;`
- **Likely wrong:** pick is not defined in this branch, and svEnd() probably clears SVSEL, so the count may throw or be wrong.  
  `if(k==='del'){const was=S.saved.slice();S.saved=S.saved.filter(a=>!SVSEL.has(a.link));save();svEnd();toast('Removed '+plu(pick.length,'story','stories')`
- **Likely wrong:** all:unset on a button removes its default styling and keyboard focus indication except the custom focus-visible rule; also the button sits inside a section that is itself clickable (data-weopen), making an interactive element nested in another.  
  `.wcv .wcv-b{all:unset;box-sizing:border-box;display:block;width:100%;margin-top:18px;padding:13px 16px;min-height:48px;`
