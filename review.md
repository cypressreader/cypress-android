# A second look at the app change

Read Dec 25, 2:38 AM Pacific, against `origin/main` (21,235 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The catch only handles 'yt', so every other error (timeout, network failure) is now silently swallowed, whereas before it fell through to the default handling.  
  `if(e==='yt'){toast('YouTube didn’t answer. Try again in a minute.');return null}}`
- **Likely wrong:** Assigns to `extra`, which is likely a const or not in scope, so it throws; the statement also wipes `extra` unconditionally, making the preceding `if(!list.length)` pointless.  
  `const at=(String(q||'').match(/^@([\w-]{2,})$/)||[])[1];if(at){if(!list.length)extra='';extra='';}`
- **Likely wrong:** The dialog's alt button result is probably not `true`, so 'Until I unmute it' may be treated as cancel or misread, and the `wk===true` check mixes up the outcomes.  
  `if(!wk)return;const wkk=wk===true;S.mute.push(w);`
- **Likely wrong:** The ownership information for Vox Media is wrong: Lupa Systems is not its owner, so readers see a false owner.  
  `['vox.com','Lupa Systems (James Murdoch)','Mixed','United`
- **Likely wrong:** CNN is wrongly listed as owned by Skydance; this is a visible factual error.  
  `['cnn.com','Skydance','Mixed','United`
- **Likely wrong:** The Verge is owned by Vox Media, not Penske Media, so the owner shown to readers is wrong.  
  `['theverge.com','Penske`
