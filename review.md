# A second look at the app change

Read Dec 12, 2:25 PM Pacific, against `origin/main` (20,175 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** When a split library is read, a key whose value is already in S is skipped if _split is unset, but the _split flag is deleted from S before reading; if sp is truthy it works, but a corrupted or missing folio:key with _split set leaves S[k] undefined and later code reading S.saved crashes.  
  `if(v===null||!(sp||S[k]===undefined))continue;`
- **Likely wrong:** Relies on #fset having a data-id, which is not shown being set; if absent feedOf returns undefined and setting .color throws.  
  `$('#fscol').oninput=e=>{feedOf($('#fset').dataset.id).color=e.target.value};`
