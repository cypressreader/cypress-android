# A second look at the app change

Read Dec 25, 12:05 AM Pacific, against `origin/main` (10,553 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The layout rule relies on :has(), which story-page CSS must not use, and a cascade that depends on it can break the layout.  
  `.dlib .dlg:not(:has(>:nth-child(6))){display:flex;flex-wrap:wrap}`
- **Likely wrong:** readSince is not shown anywhere and looks like a misspelled or missing name, which would throw a ReferenceError while the Daily is built.  
  `{const h=readSince();if(h)B.push(h)}B.push(backCoverHtml(DGL.length,wireTrending(pool)));`
- **Likely wrong:** The `srch` variable is not defined in this fragment and is likely a misspelling of the `#srch` element reference, so it would throw a ReferenceError when a notice is tapped.  
  `const srchShut=()=>{srch.classList.remove('open');TOPIC=null;QSC='all';$('#q').value=''};`
