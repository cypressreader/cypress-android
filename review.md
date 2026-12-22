# A second look at the app change

Read Dec 22, 8:46 AM Pacific, against `origin/main` (6,134 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** `pl` is defined only inside the `play` const initializer, but this code is in a different scope where it may be undefined, and `play` can be an empty string while `pl` is still used.  
  `${plu(left,'story','stories')} left${mins?', '+hrMin(mins)+' to read':''}.${play&&pl.length?' Play reads the top '`
- **Likely wrong:** Excluding .nxl from the button guard means taps on the Next up card also run the page-turn handler and may double-advance alongside the card's own click handler.  
  `if(!bk||R.web||R.busy||e.target.closest('button:not(.nxl),input,select,summary,.web,.strip,.code,.tbl'))return;`
