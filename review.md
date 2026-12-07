# A second look at the app change

Read Dec 7, 7:02 AM Pacific, against `origin/main` (10,488 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** When returning from the page, the summary is hidden by display:none rule until smon is removed, and #settitle may be null if not found, causing a script error.  
  `h.textContent=on?'More options':p?p.t:'Settings';if(on){h.tabIndex=-1;h.focus()}else d.querySelector('summary').focus()}`
