# A second look at the app change

Read Dec 12, 6:21 PM Pacific, against `origin/main` (23,943 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Deleting _split from S on load means that if libJoin is called again or the library is saved before libText runs, flagged state is lost; and for an old unsplit library the condition `!(sp||S[k]===undefined)` skips reading separate keys wrongly when S[k] exists but stale.  
  `function libJoin(){if(!S||typeof S!=='object')return;const sp=S._split;delete S._split;`
- **Likely wrong:** c.backState may not exist on an older native wrapper, so calling it throws a TypeError inside the timeout.  
  `const c=CyN();if(!c)return;BKS=o;Promise.resolve(c.backState({open:o})).catch(()=>{BKS=null})`
