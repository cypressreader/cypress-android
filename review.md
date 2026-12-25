# A second look at the app change

Read Dec 25, 2:41 AM Pacific, against `origin/main` (27,174 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** When an @handle is typed, this wipes out `extra` unconditionally, so any extra suggestion rows the popup would have shown are dropped (and `extra` may be a const).  
  `const at=(String(q||'').match(/^@([\w-]{2,})$/)||[])[1];if(at){if(!list.length)extra='';extra='';}`
- **Likely wrong:** The dialog's cancel button is now 'Cancel', but the old 'Always' button used to be the falsy return; if the alt button returns a string/other value the check wk===true makes 'Until I unmute it' work, but if askBox returns false for both alt and cancel, the 'always' choice never mutes.  
  `if(!wk)return;const wkk=wk===true;S.mute.push(w)`
- **Likely wrong:** The owner shown to readers is wrong: Vox Media is not owned by Lupa Systems, so the page displays false ownership information.  
  `['vox.com','Lupa Systems (James Murdoch)','Mixed','United`
- **Likely wrong:** CNN's owner is shown as Skydance, which is incorrect ownership information shown to readers.  
  `['cnn.com','Skydance','Mixed','United`
- **Likely wrong:** S.folders may be undefined for users without folders, causing a script error when adding a YouTube feed.  
  `if(!f.folder&&/youtube\.com\/feeds\//.test(url)){let vf=S.folders.find(o=>/^videos?$/i.test(o.name))`
