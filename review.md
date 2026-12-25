# A second look at the app change

Read Dec 25, 2:49 AM Pacific, against `origin/main` (46,318 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Assigning to `extra` here throws a TypeError if `extra` was declared with const, and otherwise it discards the extra suggestions, so the `if(!list.length)` branch does nothing.  
  `const at=(String(q||'').match(/^@([\w-]{2,})$/)||[])[1];if(at){if(!list.length)extra='';extra='';}`
- **Likely wrong:** If an IDB request never fires onsuccess or onerror because the transaction aborts, the promise never resolves and the search or backup hangs.  
  `const idbTx2=ks=>new Promise(res=>{if(!IDB.ok)return res(ks.map(()=>''));`
