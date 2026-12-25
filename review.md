# A second look at the app change

Read Dec 25, 8:56 AM Pacific, against `origin/main` (407,364 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Any long mixed letter/digit query value, such as a slug or an article ID, marks a normal public feed as private, so those sites would never be loaded through the helper.  
  `if(!/^(channel_id|playlist_id|v|list|q|url|u|id)$/i.test(k)&&/^(?=.*\d)(?=.*[a-z])[\w-]{24,}$/i.test(v)&&!/[-_][a-z]+[-_]/i.test(v))return true`
- **Likely wrong:** If the idbTx call returns null on failure, the check !ok handles it, but a rejected promise has no catch handler, so an IndexedDB error leaves an unhandled rejection and the stored cache is never trimmed.  
  `if(c&&IDB.ok){CKI=1;mv=true;idbTx('readwrite',st=>{st.put({c},'~cache')}).then(ok=>{if(!ok){CKI=0;keep()}})}`
