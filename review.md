# A second look at the app change

Read Dec 29, 9:49 AM Pacific, against `origin/main` (10,312 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The alt button (Email instead) clears the kept text, and every button including Cancel deletes it, so words typed in a long box are lost even when the box is dismissed with Back-like paths; the comment says only Cancel and the main button clear them.  
  `if(b&&b.dataset.a==='2'&&o.input)o.value=d.querySelector('#ask-i').value;if(b){if(o.keep)delete ASKD[o.keep];`
- **Likely wrong:** LAYER is a name the change does not show and is likely misspelled or not the layer list used by pushLayer and dropLayer, which would throw when opening find.  
  `if(b.hidden||!LAYER.includes('find')){b.hidden=false;pushLayer('find')}const`
- **Likely wrong:** firstTry returns immediately if S.offline is true, but the online event handler may fire while S.offline is still set, so the first retry never runs.  
  `if(noneYet()){firstTry(3);return}if(S.offline||FROZEN||out<3e4`
