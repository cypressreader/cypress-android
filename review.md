# A second look at the app change

Read Dec 27, 1:09 PM Pacific, against `origin/main` (8,286 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The old condition suppressed the tap only for '.book'; the new one swallows every outside tap except on '#mo,#rp', so ordinary controls such as links and buttons stop working while the Text sheet is open.  
  `if(!t.closest('#aapop')){aaClose(false);if(!t.closest('#mo,#rp')){e.stopPropagation();e.preventDefault()}/*`
