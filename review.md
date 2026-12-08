# A second look at the app change

Read Dec 8, 10:16 AM Pacific, against `origin/main` (16,317 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Choosing "Reader view" sets f.rv=1, so the dropdown reads back as '0' for that site, but selecting "Site view" ('1') only sets f.web and clears rv. That part is fine, but the always-reader flag set by tzFull is shown as Reader view with no way to tell it from the default, so the original default beh  
  `if(t.value==='0')f.rv=1;if(t.value==='p')f.tz=1}`
- **Likely wrong:** The opening paragraphs are taken from an unsanitized node and passed on as HTML, which can include markup or scripts from the publisher.  
  `else if(n.pw||n.gated_preview){weHand(a,[...n.querySelectorAll('p')].map(x=>x.outerHTML).slice(0,2).join(''))}`
