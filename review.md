# A second look at the app change

Read Dec 29, 4:33 PM Pacific, against `origin/main` (28,502 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The condition no longer subtracts the list width from VW, so it tests the list pane's width, which is the wrong value for the phone-layout check.  
  `nrPhone=()=>VW<NRMIN||(document.body.classList.contains('split')&&Math.max(300,VW*.4)<NRMIN);`
- **Likely wrong:** A failed first load leaves the error message (over 99 characters) in place, so the next open never retries the fetch and the reader sees the error forever.  
  `if(p.textContent.length>99)return;p.textContent='Loading…';`
