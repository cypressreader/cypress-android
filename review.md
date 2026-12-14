# A second look at the app change

Read Dec 13, 7:07 PM Pacific, against `origin/main` (51,985 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** A piece cancelled deliberately (ok!==1 when skipping or restarting) before it started is counted as an engine failure and can stop reading with an error message.  
  `if(ok!==1&&!t0){TTS.bad=(TTS.bad||0)+1;if(TTS.bad>=2||last){try{ttsStop()}catch(e){}toast(`
- **Likely wrong:** The rule says state uses aria-pressed, but the toggle was changed to role=switch with aria-checked and aria-pressed dropped.  
  `fb.setAttribute('role','switch');fb.setAttribute('aria-checked',String(fo));fb.textContent=fo?'On':'Off'}`
- **Likely wrong:** The new site-sheet toggles use role=switch/aria-checked instead of aria-pressed, breaking the app's state rule.  
  `b.type='button';b.className='tg fstg';b.setAttribute('role','switch');`
- **Likely wrong:** The reminder button is gated on the 'tts' feature rather than a notifications feature, so it appears or hides for the wrong reason.  
  `const remindBtn=()=>nFeat('tts')&&!(isOn('dgon')&&isOn('dgnotif'))?`
